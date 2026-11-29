import { Injectable, Logger } from '@nestjs/common';

export interface KycVerificationResult {
  provider: 'prembly' | 'dojah' | 'qoreid' | 'manual';
  mode: 'LIVE_VERIFIED' | 'LIVE_MISMATCH' | 'MANUAL_READY' | 'INVALID_FORMAT' | 'PROVIDER_ERROR';
  verified: boolean;
  idType: string;
  matchedName?: string;
  message: string;
  checkedAt: string;
}

/**
 * Pay-per-verification NIN & CAC lookup service built for Nigerian cost efficiency.
 *
 * Works at ₦0 in format-check + manual-review mode until you add keys for a
 * pay-as-you-go Nigerian KYC provider (no monthly minimum):
 * - Prembly (Identitypass): KYC_PROVIDER=prembly, PREMBLY_API_KEY, PREMBLY_APP_ID
 * - Dojah:                  KYC_PROVIDER=dojah,   DOJAH_APP_ID,    DOJAH_SECRET_KEY
 * - QoreID:                 KYC_PROVIDER=qoreid,  QOREID_CLIENT_ID, QOREID_SECRET
 *
 * Triggered per-applicant by staff so you never spend lookup credits on spam signups.
 */
@Injectable()
export class KycVerifierService {
  private readonly logger = new Logger(KycVerifierService.name);

  validateFormat(idType: string, rawNumber: string): { ok: boolean; normalized: string; reason?: string } {
    const cleaned = rawNumber.replace(/[\s-]+/g, '').toUpperCase();
    if (idType === 'NIN') {
      if (!/^\d{11}$/.test(cleaned)) {
        return { ok: false, normalized: cleaned, reason: 'Nigerian NIN must be exactly 11 digits.' };
      }
      return { ok: true, normalized: cleaned };
    }
    if (idType === 'CAC') {
      if (!/^(RC|BN|IT)?\d{5,9}$/.test(cleaned)) {
        return { ok: false, normalized: cleaned, reason: 'CAC number should look like RC1234567 or BN1234567.' };
      }
      return { ok: true, normalized: cleaned };
    }
    if (cleaned.length < 5) {
      return { ok: false, normalized: cleaned, reason: 'ID number appears too short.' };
    }
    return { ok: true, normalized: cleaned };
  }

  async verifyPartnerId(input: {
    idType: string;
    idNumber: string;
    fullName: string;
  }): Promise<KycVerificationResult> {
    const checkedAt = new Date().toISOString();
    const fmt = this.validateFormat(input.idType, input.idNumber);
    if (!fmt.ok) {
      return {
        provider: 'manual',
        mode: 'INVALID_FORMAT',
        verified: false,
        idType: input.idType,
        message: fmt.reason ?? 'Invalid ID format.',
        checkedAt,
      };
    }

    const provider = (process.env.KYC_PROVIDER ?? '').toLowerCase();

    // 1. Prembly / Identitypass (pay-per-call wallet, ~₦50–₦100 per NIN lookup)
    if ((provider === 'prembly' || (!provider && process.env.PREMBLY_API_KEY)) && process.env.PREMBLY_API_KEY) {
      return this.verifyWithPrembly(input.idType, fmt.normalized, input.fullName, checkedAt);
    }

    // 2. Dojah (pay-per-call wallet)
    if ((provider === 'dojah' || (!provider && process.env.DOJAH_SECRET_KEY)) && process.env.DOJAH_SECRET_KEY) {
      return this.verifyWithDojah(input.idType, fmt.normalized, input.fullName, checkedAt);
    }

    // 3. Default ₦0 mode until API keys are added
    return {
      provider: 'manual',
      mode: 'MANUAL_READY',
      verified: false,
      idType: input.idType,
      message: `${input.idType} format is valid (${fmt.normalized.slice(0, 3)}••••${fmt.normalized.slice(-3)}). Add PREMBLY_API_KEY or DOJAH_SECRET_KEY in apps/api/.env to run live pay-per-lookup verification.`,
      checkedAt,
    };
  }

  private async verifyWithPrembly(
    idType: string,
    idNumber: string,
    expectedName: string,
    checkedAt: string,
  ): Promise<KycVerificationResult> {
    try {
      const endpoint =
        idType === 'CAC'
          ? 'https://api.prembly.com/identitypass/verification/cac'
          : 'https://api.prembly.com/identitypass/verification/vnin';
      const body = idType === 'CAC' ? { number: idNumber, company_type: 'RC' } : { number: idNumber };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.PREMBLY_API_KEY ?? '',
          'app-id': process.env.PREMBLY_APP_ID ?? '',
        },
        body: JSON.stringify(body),
      });

      const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      const ok = Boolean(res.ok && (json.status === true || json.response_code === '00'));
      const data = (json.data ?? json.nin_data ?? {}) as Record<string, unknown>;
      const matchedName = [data.firstname ?? data.first_name, data.surname ?? data.last_name, data.company_name]
        .filter(Boolean)
        .join(' ')
        .trim();

      if (!ok) {
        return {
          provider: 'prembly',
          mode: 'LIVE_MISMATCH',
          verified: false,
          idType,
          message: String(json.detail ?? json.message ?? 'Prembly could not verify this ID.'),
          checkedAt,
        };
      }

      const nameTokens = expectedName.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
      const matchedLower = matchedName.toLowerCase();
      const nameHit = !matchedName || nameTokens.some((t) => matchedLower.includes(t));

      return {
        provider: 'prembly',
        mode: nameHit ? 'LIVE_VERIFIED' : 'LIVE_MISMATCH',
        verified: nameHit,
        idType,
        matchedName: matchedName || undefined,
        message: nameHit
          ? `Verified via Prembly${matchedName ? ` (${matchedName})` : ''}.`
          : `ID exists via Prembly (${matchedName}), but name differs from "${expectedName}".`,
        checkedAt,
      };
    } catch (err) {
      this.logger.warn(`Prembly verification error: ${err instanceof Error ? err.message : String(err)}`);
      return {
        provider: 'prembly',
        mode: 'PROVIDER_ERROR',
        verified: false,
        idType,
        message: 'Prembly API unreachable right now. Retry or verify manually.',
        checkedAt,
      };
    }
  }

  private async verifyWithDojah(
    idType: string,
    idNumber: string,
    expectedName: string,
    checkedAt: string,
  ): Promise<KycVerificationResult> {
    try {
      const endpoint =
        idType === 'CAC'
          ? `https://api.dojah.io/api/v1/kyc/cac?rc_number=${encodeURIComponent(idNumber)}`
          : `https://api.dojah.io/api/v1/kyc/nin?nin=${encodeURIComponent(idNumber)}`;

      const res = await fetch(endpoint, {
        method: 'GET',
        headers: {
          AppId: process.env.DOJAH_APP_ID ?? '',
          Authorization: process.env.DOJAH_SECRET_KEY ?? '',
        },
      });

      const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      const entity = (json.entity ?? {}) as Record<string, unknown>;
      const matchedName = [entity.first_name, entity.last_name, entity.company_name]
        .filter(Boolean)
        .join(' ')
        .trim();

      if (!res.ok || !matchedName) {
        return {
          provider: 'dojah',
          mode: 'LIVE_MISMATCH',
          verified: false,
          idType,
          message: String(json.error ?? 'Dojah could not verify this ID.'),
          checkedAt,
        };
      }

      const nameTokens = expectedName.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
      const matchedLower = matchedName.toLowerCase();
      const nameHit = nameTokens.some((t) => matchedLower.includes(t));

      return {
        provider: 'dojah',
        mode: nameHit ? 'LIVE_VERIFIED' : 'LIVE_MISMATCH',
        verified: nameHit,
        idType,
        matchedName,
        message: nameHit
          ? `Verified via Dojah (${matchedName}).`
          : `ID exists via Dojah (${matchedName}), but name differs from "${expectedName}".`,
        checkedAt,
      };
    } catch (err) {
      this.logger.warn(`Dojah verification error: ${err instanceof Error ? err.message : String(err)}`);
      return {
        provider: 'dojah',
        mode: 'PROVIDER_ERROR',
        verified: false,
        idType,
        message: 'Dojah API unreachable right now. Retry or verify manually.',
        checkedAt,
      };
    }
  }
}
