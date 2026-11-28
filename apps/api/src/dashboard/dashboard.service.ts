import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AdminUpdateOrganizationInput, AdminUpdateUserInput } from '@dealo/shared';
import {
  CandidateScreenStatus,
  HireInquiryStatus,
  JobStatus,
  OrgVerificationStatus,
  UserRole,
} from '@prisma/client';

import { NOT_REVOKED } from '../auth/auth.service';
import type { AuthUser } from '../auth/auth.types';
import { AuditLogService } from '../common/audit-log.service';
import { normalizeEmail } from '../common/normalize-email';
import type { AppEnv } from '../config/env.validation';
import { EmailService } from '../email/email.service';
import { jobPartnerGrantedEmail } from '../email/email.templates';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

const STAFF_ROLES: UserRole[] = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.RECRUITER, UserRole.FINANCE, UserRole.OPERATIONS];

const MANAGE_ROLES: UserRole[] = [
  UserRole.SUPER_ADMIN,
  UserRole.ADMIN,
  UserRole.RECRUITER,
  UserRole.OPERATIONS,
];

type RoleGroup = 'admin' | 'employer' | 'talent';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);
  private readonly appUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
    private readonly email: EmailService,
    private readonly notifications: NotificationsService,
    config: ConfigService<AppEnv, true>,
  ) {
    this.appUrl = config.get('APP_URL', { infer: true }).replace(/\/$/, '');
  }

  private canManageAll(user: AuthUser) {
    return user.roles.some((role) => MANAGE_ROLES.includes(role));
  }

  private roleGroup(user: AuthUser): RoleGroup {
    if (this.canManageAll(user)) return 'admin';
    if (user.roles.includes(UserRole.TALENT) && !user.roles.includes(UserRole.EMPLOYER)) {
      return 'talent';
    }
    return 'employer';
  }

  async overview(user: AuthUser) {
    const roleGroup = this.roleGroup(user);
    const base = {
      roleGroup,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
      },
    };

    if (roleGroup === 'admin') {
      return { ...base, workspace: await this.adminWorkspace() };
    }
    if (roleGroup === 'talent') {
      return { ...base, workspace: await this.talentWorkspace(user) };
    }
    return { ...base, workspace: await this.employerWorkspace(user) };
  }

  private async adminWorkspace() {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalRequests,
      newCount,
      contactedCount,
      qualifiedCount,
      convertedCount,
      closedCount,
      totalUsers,
      employers,
      talent,
      staff,
      candidatesTotal,
      candidatesScreening,
      candidatesScreened,
      shortlists,
      publishedPosts,
      draftPosts,
      newsletterSent,
      recentRequests,
      recentUsers,
      newThisWeek,
      convertedThisWeek,
      partnerJobsOpen,
      partnerJobsTotal,
      partnerApplications,
      partnerOrgs,
    ] = await Promise.all([
      this.prisma.hireInquiry.count(),
      this.prisma.hireInquiry.count({ where: { status: HireInquiryStatus.NEW } }),
      this.prisma.hireInquiry.count({ where: { status: HireInquiryStatus.CONTACTED } }),
      this.prisma.hireInquiry.count({ where: { status: HireInquiryStatus.QUALIFIED } }),
      this.prisma.hireInquiry.count({ where: { status: HireInquiryStatus.CONVERTED } }),
      this.prisma.hireInquiry.count({ where: { status: HireInquiryStatus.CLOSED } }),
      this.prisma.user.count(),
      this.prisma.user.count({
        where: { roles: { some: { role: { code: UserRole.EMPLOYER } } } },
      }),
      this.prisma.user.count({
        where: { roles: { some: { role: { code: UserRole.TALENT } } } },
      }),
      this.prisma.user.count({
        where: {
          roles: {
            some: {
              role: {
                code: {
                  in: [
                    UserRole.SUPER_ADMIN,
                    UserRole.ADMIN,
                    UserRole.RECRUITER,
                    UserRole.FINANCE,
                    UserRole.OPERATIONS,
                  ],
                },
              },
            },
          },
        },
      }),
      this.prisma.candidate.count(),
      this.prisma.candidate.count({
        where: {
          screenStatus: {
            in: [CandidateScreenStatus.NEW, CandidateScreenStatus.SCREENING],
          },
        },
      }),
      this.prisma.candidate.count({
        where: { screenStatus: CandidateScreenStatus.SCREENED },
      }),
      this.prisma.shortlist.count(),
      this.prisma.blogPost.count({ where: { status: 'PUBLISHED' } }),
      this.prisma.blogPost.count({ where: { status: 'DRAFT' } }),
      this.prisma.newsletterCampaign.count({ where: { status: 'SENT' } }),
      this.prisma.hireInquiry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
      this.prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { roles: { include: { role: true } } },
      }),
      this.prisma.hireInquiry.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      this.prisma.hireInquiry.count({
        where: { status: HireInquiryStatus.CONVERTED, updatedAt: { gte: sevenDaysAgo } },
      }),
      this.prisma.job.count({
        where: { externalRef: { isSet: true }, status: 'OPEN' },
      }),
      this.prisma.job.count({ where: { externalRef: { isSet: true } } }),
      this.prisma.application.count({
        where: { job: { externalRef: { isSet: true } } },
      }),
      this.prisma.job.findMany({
        where: { externalRef: { isSet: true } },
        select: { organizationId: true },
        distinct: ['organizationId'],
      }),
    ]);

    const conversionRate =
      totalRequests === 0 ? 0 : Math.round((convertedCount / totalRequests) * 100);

    const attention: Array<{ label: string; href: string; tone: 'urgent' | 'watch' }> = [];
    if (newCount > 0) {
      attention.push({
        label: `${newCount} new hire request${newCount === 1 ? '' : 's'} need triage`,
        href: '/dashboard/requests',
        tone: 'urgent',
      });
    }
    if (candidatesScreening > 0) {
      attention.push({
        label: `${candidatesScreening} candidate${candidatesScreening === 1 ? '' : 's'} in screening`,
        href: '/dashboard/talent',
        tone: 'watch',
      });
    }
    if (draftPosts > 0) {
      attention.push({
        label: `${draftPosts} draft blog post${draftPosts === 1 ? '' : 's'} waiting`,
        href: '/dashboard/blog',
        tone: 'watch',
      });
    }

    return {
      kind: 'admin' as const,
      headline: 'Operations command center',
      subcopy:
        'Pipeline, people, and content across Dealo hiring for Nigeria, Africa, and inbound US/global teams.',
      kpis: {
        openPipeline: newCount + contactedCount + qualifiedCount,
        conversionRate,
        newThisWeek,
        convertedThisWeek,
        activeTalentPool: candidatesScreened,
      },
      pipeline: {
        new: newCount,
        contacted: contactedCount,
        qualified: qualifiedCount,
        converted: convertedCount,
        closed: closedCount,
        total: totalRequests,
      },
      users: { total: totalUsers, employers, talent, staff },
      talentOps: {
        candidates: candidatesTotal,
        inScreening: candidatesScreening,
        screened: candidatesScreened,
        shortlists,
      },
      content: {
        publishedPosts,
        draftPosts,
        newsletterSent,
      },
      partners: {
        orgs: partnerOrgs.length,
        jobsOpen: partnerJobsOpen,
        jobsTotal: partnerJobsTotal,
        applications: partnerApplications,
      },
      attention,
      recentRequests: recentRequests.map((item) => this.mapRequest(item)),
      recentUsers: recentUsers.map((row) => ({
        id: row.id,
        email: row.email,
        firstName: row.firstName,
        lastName: row.lastName,
        roles: row.roles.map((a) => a.role.code),
        createdAt: row.createdAt,
      })),
      // backward-compatible aliases for older clients
      stats: {
        totalRequests,
        openRequests: newCount,
        inProgress: contactedCount + qualifiedCount,
        converted: convertedCount,
      },
      userStats: { totalUsers, employers, talent, staff },
    };
  }

  private async employerWorkspace(user: AuthUser) {
    const email = normalizeEmail(user.email);
    const where = { email };

    const [
      total,
      openCount,
      inProgress,
      converted,
      closed,
      recentRequests,
      orgs,
      shortlists,
    ] = await Promise.all([
      this.prisma.hireInquiry.count({ where }),
      this.prisma.hireInquiry.count({ where: { ...where, status: HireInquiryStatus.NEW } }),
      this.prisma.hireInquiry.count({
        where: {
          ...where,
          status: { in: [HireInquiryStatus.CONTACTED, HireInquiryStatus.QUALIFIED] },
        },
      }),
      this.prisma.hireInquiry.count({
        where: { ...where, status: HireInquiryStatus.CONVERTED },
      }),
      this.prisma.hireInquiry.count({
        where: { ...where, status: HireInquiryStatus.CLOSED },
      }),
      this.prisma.hireInquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
      this.organization(user),
      this.prisma.shortlist.findMany({
        where: { hireInquiry: { email } },
        orderBy: { updatedAt: 'desc' },
        take: 6,
        include: {
          hireInquiry: {
            select: { id: true, companyName: true, roleTitle: true, status: true },
          },
          _count: { select: { entries: true } },
        },
      }),
    ]);

    const headcountRequested = recentRequests.reduce(
      (sum, item) => sum + item.numberOfProfessionals,
      0,
    );

    const isPartner = user.roles.includes(UserRole.JOB_PARTNER);
    const nextActions: Array<{ label: string; href: string }> = [];
    if (isPartner) {
      nextActions.push({ label: 'Create a job posting', href: '/dashboard/ats/jobs/new' });
      nextActions.push({ label: 'Monitor applicants in ATS', href: '/dashboard/ats' });
    }
    if (total === 0) {
      nextActions.push({
        label: isPartner ? 'Or request a Dealo shortlist' : 'Submit your first hire request',
        href: '/hire',
      });
    } else if (openCount > 0) {
      nextActions.push({
        label: 'Dealo is reviewing your newest requests',
        href: '/dashboard/requests',
      });
    }
    if (shortlists.length > 0) {
      nextActions.push({ label: 'Review candidate shortlists', href: '/dashboard/talent' });
    }
    if (orgs.length === 0) {
      nextActions.push({
        label: 'Organization setup unlocks team invites next',
        href: '/dashboard/organization',
      });
    }

    return {
      kind: 'employer' as const,
      headline: 'Hiring workspace',
      subcopy: isPartner
        ? 'Post roles to the Dealo board, review applicants, and still request vetted shortlists when you need us.'
        : 'Track US-ready and Africa-based office talent and skilled trades from request to shortlist.',
      kpis: {
        activeRequests: openCount + inProgress,
        filled: converted,
        rolesInFlight: recentRequests.filter((r) =>
          ['NEW', 'CONTACTED', 'QUALIFIED'].includes(r.status),
        ).length,
        peopleRequested: headcountRequested,
      },
      stats: {
        totalRequests: total,
        openRequests: openCount,
        inProgress,
        converted,
        closed,
      },
      organizations: orgs,
      shortlists: shortlists.map((list) => ({
        id: list.id,
        title: list.title,
        candidateCount: list._count.entries,
        hireInquiry: list.hireInquiry,
        updatedAt: list.updatedAt,
      })),
      nextActions,
      recentRequests: recentRequests.map((item) => this.mapRequest(item)),
      userStats: null,
    };
  }

  private async talentWorkspace(user: AuthUser) {
    let candidate = await this.prisma.candidate.findUnique({
      where: { userId: user.id },
    });

    if (!candidate) {
      const email = normalizeEmail(user.email);
      const unlinked = await this.prisma.candidate.findFirst({
        where: { email, OR: [{ userId: null }, { userId: { isSet: false } }] },
      });
      if (unlinked) {
        candidate = await this.prisma.candidate.update({
          where: { id: unlinked.id },
          data: { userId: user.id },
        });
      } else {
        candidate = await this.prisma.candidate.create({
          data: {
            fullName: `${user.firstName} ${user.lastName}`.trim() || email,
            email,
            userId: user.id,
          },
        });
      }
    }

    const [documentCount, matchEntries, hasCv] = await Promise.all([
      this.prisma.candidateDocument.count({ where: { candidateId: candidate.id } }),
      this.prisma.shortlistEntry.findMany({
        where: { candidateId: candidate.id },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        include: {
          shortlist: {
            include: {
              hireInquiry: {
                select: {
                  companyName: true,
                  roleTitle: true,
                  status: true,
                  location: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.candidateDocument.count({
        where: { candidateId: candidate.id, kind: 'CV' },
      }),
    ]);

    const checklist = [
      {
        id: 'profile',
        label: 'Profile linked',
        done: Boolean(candidate.userId),
      },
      {
        id: 'role',
        label: 'Role title set',
        done: Boolean(candidate.roleTitle?.trim()),
      },
      {
        id: 'location',
        label: 'Location set',
        done: Boolean(candidate.location?.trim()),
      },
      {
        id: 'cv',
        label: 'CV uploaded',
        done: hasCv > 0,
      },
      {
        id: 'docs',
        label: 'At least one document',
        done: documentCount > 0,
      },
    ];
    const readiness = Math.round(
      (checklist.filter((item) => item.done).length / checklist.length) * 100,
    );

    return {
      kind: 'talent' as const,
      headline: 'Career console',
      subcopy:
        'Stay shortlist-ready for office and skilled trades roles across Nigeria, Africa, and inbound global hiring.',
      candidate: {
        id: candidate.id,
        fullName: candidate.fullName,
        email: candidate.email,
        phone: candidate.phone,
        roleTitle: candidate.roleTitle,
        location: candidate.location,
        screenStatus: candidate.screenStatus,
      },
      kpis: {
        readiness,
        matches: matchEntries.length,
        documents: documentCount,
        screenStatus: candidate.screenStatus,
      },
      checklist,
      recentMatches: matchEntries.map((entry) => ({
        id: entry.id,
        rank: entry.rank,
        shortlistTitle: entry.shortlist.title,
        companyName: entry.shortlist.hireInquiry.companyName,
        roleTitle: entry.shortlist.hireInquiry.roleTitle,
        status: entry.shortlist.hireInquiry.status,
        location: entry.shortlist.hireInquiry.location,
      })),
      stats: {
        totalRequests: matchEntries.length,
        openRequests: matchEntries.filter((e) =>
          ['NEW', 'CONTACTED', 'QUALIFIED'].includes(e.shortlist.hireInquiry.status),
        ).length,
        inProgress: 0,
        converted: matchEntries.filter((e) => e.shortlist.hireInquiry.status === 'CONVERTED')
          .length,
      },
      recentRequests: [],
      userStats: null,
    };
  }

  async requests(user: AuthUser) {
    const canManageAll = this.canManageAll(user);
    const orgIds = canManageAll
      ? []
      : (await this.prisma.organizationMember.findMany({ where: { userId: user.id }, select: { organizationId: true } })).map((m) => m.organizationId);
    const where = canManageAll
      ? {}
      : { OR: [{ email: normalizeEmail(user.email) }, ...(orgIds.length ? [{ organizationId: { in: orgIds } }] : [])] };

    return this.prisma.hireInquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async users(user: AuthUser) {
    if (!this.canManageAll(user)) {
      return [];
    }

    const rows = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 1000,
      include: {
        roles: { include: { role: true } },
        _count: { select: { resumes: true } },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      email: row.email,
      firstName: row.firstName,
      lastName: row.lastName,
      avatarUrl: row.avatarUrl,
      authProvider: row.authProvider,
      isActive: row.isActive,
      isEmailVerified: row.isEmailVerified,
      lastLoginAt: row.lastLoginAt,
      createdAt: row.createdAt,
      premiumUntil: row.premiumUntil && row.premiumUntil > new Date() ? row.premiumUntil : null,
      resumes: row._count.resumes,
      roles: row.roles.map((assignment) => assignment.role.code),
    }));
  }

  /**
   * Admins can switch accounts on or off and confirm emails; only super admins change roles
   * or touch other staff accounts. Nobody can change their own account here.
   */
  /** Make sure Role rows exist (e.g. JOB_PARTNER added after an older seed). */
  private async ensureRoles(codes: UserRole[]) {
    const labels: Partial<Record<UserRole, { name: string; description: string }>> = {
      [UserRole.JOB_PARTNER]: {
        name: 'Job partner',
        description: 'Admin-approved partner who can post jobs on Dealo',
      },
      [UserRole.EMPLOYER]: {
        name: 'Employer',
        description: 'Employer organization user',
      },
      [UserRole.TALENT]: {
        name: 'Talent',
        description: 'Professional / candidate user',
      },
    };

    for (const code of codes) {
      const meta = labels[code] ?? { name: code, description: code };
      await this.prisma.role.upsert({
        where: { code },
        update: {},
        create: { code, name: meta.name, description: meta.description },
      });
    }

    const roleRows = await this.prisma.role.findMany({ where: { code: { in: codes } } });
    if (roleRows.length !== codes.length) {
      const found = new Set(roleRows.map((r) => r.code));
      const missing = codes.filter((code) => !found.has(code));
      throw new BadRequestException(`Could not create role records: ${missing.join(', ')}`);
    }
    return roleRows;
  }

  async updateUser(id: string, input: AdminUpdateUserInput, actor: AuthUser) {
    const isSuper = actor.roles.includes(UserRole.SUPER_ADMIN);
    const isAdmin = isSuper || actor.roles.includes(UserRole.ADMIN);
    if (!isAdmin) throw new ForbiddenException('Only admins can change accounts');
    if (!/^[a-f0-9]{24}$/i.test(id)) throw new NotFoundException('User not found');
    if (id === actor.id) throw new BadRequestException('You cannot change your own account here');

    const target = await this.prisma.user.findUnique({ where: { id }, include: { roles: { include: { role: true } } } });
    if (!target) throw new NotFoundException('User not found');
    const current = target.roles.map((r) => r.role.code);
    const targetIsStaff = current.some((r) => STAFF_ROLES.includes(r));
    if (!isSuper && targetIsStaff) {
      throw new ForbiddenException('Only a super admin can change staff accounts');
    }

    const partnerAssignable = new Set<UserRole>([UserRole.EMPLOYER, UserRole.TALENT, UserRole.JOB_PARTNER]);

    if (input.roles) {
      if (!isSuper) {
        // Plain admins may only grant/revoke partner & customer roles — not staff.
        const touchingStaff =
          input.roles.some((r) => STAFF_ROLES.includes(r as UserRole)) ||
          current.some((r) => STAFF_ROLES.includes(r) && !input.roles!.includes(r));
        if (touchingStaff) {
          throw new ForbiddenException('Only a super admin can assign staff roles');
        }
        const invalid = input.roles.filter((r) => !partnerAssignable.has(r as UserRole));
        if (invalid.length) {
          throw new ForbiddenException('Admins can only set Employer, Talent, or Job partner roles');
        }
      }
    }

    const losesSuper =
      current.includes(UserRole.SUPER_ADMIN) &&
      ((input.roles && !input.roles.includes(UserRole.SUPER_ADMIN)) || input.isActive === false);
    if (losesSuper) {
      const supers = await this.prisma.userRoleAssignment.count({
        where: { role: { code: UserRole.SUPER_ADMIN }, user: { isActive: true } },
      });
      if (supers <= 1) throw new BadRequestException('Keep at least one active super admin');
    }

    await this.prisma.user.update({
      where: { id },
      data: {
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.isEmailVerified ? { isEmailVerified: true, emailVerifyToken: null } : {}),
      },
    });
    if (input.isActive === false) {
      await this.prisma.refreshToken.updateMany({ where: { userId: id, ...NOT_REVOKED }, data: { revokedAt: new Date() } });
    }

    let grantedJobPartner = false;
    if (input.roles) {
      try {
        const wanted = [...new Set(input.roles)] as UserRole[];
        // Partners post jobs as employers — always keep EMPLOYER with JOB_PARTNER.
        if (wanted.includes(UserRole.JOB_PARTNER) && !wanted.includes(UserRole.EMPLOYER)) {
          wanted.push(UserRole.EMPLOYER);
        }

        const roleRows = await this.ensureRoles(wanted);
        const wantedSet = new Set(wanted);
        const existing = await this.prisma.userRoleAssignment.findMany({
          where: { userId: id },
          include: { role: true },
        });
        const removeIds = existing.filter((a) => !wantedSet.has(a.role.code)).map((a) => a.id);
        if (removeIds.length) {
          await this.prisma.userRoleAssignment.deleteMany({ where: { id: { in: removeIds } } });
        }
        const have = new Set(existing.filter((a) => wantedSet.has(a.role.code)).map((a) => a.role.code));
        for (const role of roleRows) {
          if (have.has(role.code)) continue;
          await this.prisma.userRoleAssignment.create({
            data: { userId: id, roleId: role.id },
          });
        }

        grantedJobPartner = wanted.includes(UserRole.JOB_PARTNER) && !current.includes(UserRole.JOB_PARTNER);
        // Target user only — never touch the admin's session.
        await this.prisma.refreshToken.updateMany({
          where: { userId: id, ...NOT_REVOKED },
          data: { revokedAt: new Date() },
        });
      } catch (error) {
        this.logger.error(
          `Failed to update roles for ${id}: ${error instanceof Error ? error.stack ?? error.message : String(error)}`,
        );
        throw new BadRequestException(
          error instanceof Error ? error.message : 'Could not update roles. Try again.',
        );
      }
    }

    if (grantedJobPartner) {
      const atsUrl = `${this.appUrl}/dashboard/ats`;
      try {
        await this.notifications.notify([id], {
          type: 'ats.job_partner.granted',
          title: 'You can post jobs on Dealo',
          body: 'Your account is now a job partner. Open Post jobs in your dashboard to create a workspace and publish roles.',
          link: '/dashboard/ats',
        });
      } catch (error) {
        this.logger.warn(
          `Job partner notification failed for ${target.email}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
      try {
        await this.email.send(
          jobPartnerGrantedEmail({
            to: target.email,
            firstName: target.firstName,
            atsUrl,
          }),
        );
      } catch (error) {
        this.logger.warn(
          `Job partner email failed for ${target.email}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    try {
      await this.auditLog.record({
        action: 'ADMIN_USER_UPDATED',
        entityType: 'User',
        entityId: id,
        actorId: actor.id,
        metadata: {
          ...input,
          previousRoles: current,
          staff: current.some((r) => STAFF_ROLES.includes(r)),
          grantedJobPartner,
        },
      });
    } catch (error) {
      this.logger.warn(
        `Audit log failed after user update ${id}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    const updated = await this.prisma.user.findUnique({
      where: { id },
      include: {
        roles: { include: { role: true } },
        _count: { select: { resumes: true } },
      },
    });
    if (!updated) return null;
    return {
      id: updated.id,
      email: updated.email,
      firstName: updated.firstName,
      lastName: updated.lastName,
      avatarUrl: updated.avatarUrl,
      authProvider: updated.authProvider,
      isActive: updated.isActive,
      isEmailVerified: updated.isEmailVerified,
      lastLoginAt: updated.lastLoginAt,
      createdAt: updated.createdAt,
      premiumUntil: updated.premiumUntil && updated.premiumUntil > new Date() ? updated.premiumUntil : null,
      resumes: updated._count.resumes,
      roles: updated.roles.map((assignment) => assignment.role.code),
    };
  }

  async organization(user: AuthUser) {
    const memberships = await this.prisma.organizationMember.findMany({
      where: { userId: user.id },
      include: {
        organization: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return memberships.map((membership) => ({
      id: membership.organization.id,
      name: membership.organization.name,
      slug: membership.organization.slug,
      isOwner: membership.isOwner,
      title: membership.title,
      members: membership.organization.members.map((member) => ({
        id: member.user.id,
        email: member.user.email,
        firstName: member.user.firstName,
        lastName: member.user.lastName,
        title: member.title,
        isOwner: member.isOwner,
      })),
    }));
  }

  /** Staff list of hiring workspaces for verification review and kill switches. */
  async organizations(actor: AuthUser) {
    if (!this.canManageAll(actor)) throw new ForbiddenException('Staff only');
    const rows = await this.prisma.organization.findMany({
      orderBy: [{ verificationStatus: 'asc' }, { updatedAt: 'desc' }],
      take: 500,
      include: {
        _count: { select: { members: true, jobs: true } },
        jobs: { where: { status: JobStatus.OPEN }, select: { id: true }, take: 1 },
      },
    });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      website: row.website,
      isActive: row.isActive,
      careersEnabled: row.careersEnabled,
      verificationStatus: row.verificationStatus,
      workEmail: row.workEmail,
      workEmailVerifiedAt: row.workEmailVerifiedAt,
      cacNumber: row.cacNumber,
      verificationSubmittedAt: row.verificationSubmittedAt,
      verificationReviewedAt: row.verificationReviewedAt,
      verificationNote: row.verificationNote,
      plan: row.plan,
      maxOpenJobs: row.maxOpenJobs,
      members: row._count.members,
      jobs: row._count.jobs,
      hasOpenJobs: row.jobs.length > 0,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  }

  async updateOrganization(id: string, input: AdminUpdateOrganizationInput, actor: AuthUser) {
    if (!actor.roles.includes(UserRole.SUPER_ADMIN) && !actor.roles.includes(UserRole.ADMIN)) {
      throw new ForbiddenException('Only admins can change organizations');
    }
    if (!/^[a-f0-9]{24}$/i.test(id)) throw new NotFoundException('Organization not found');
    const existing = await this.prisma.organization.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Organization not found');

    if (input.verificationStatus === OrgVerificationStatus.VERIFIED && !existing.workEmailVerifiedAt) {
      throw new BadRequestException('Confirm the company work email before approving verification');
    }

    const reviewing =
      input.verificationStatus === OrgVerificationStatus.VERIFIED ||
      input.verificationStatus === OrgVerificationStatus.REJECTED;

    const updated = await this.prisma.organization.update({
      where: { id },
      data: {
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.careersEnabled !== undefined ? { careersEnabled: input.careersEnabled } : {}),
        ...(input.verificationStatus !== undefined ? { verificationStatus: input.verificationStatus } : {}),
        ...(input.verificationNote !== undefined ? { verificationNote: input.verificationNote } : {}),
        ...(reviewing ? { verificationReviewedAt: new Date() } : {}),
      },
    });

    // Deactivating closes the workspace for members and stops careers/job board exposure.
    if (input.isActive === false && existing.isActive) {
      await this.prisma.job.updateMany({
        where: { organizationId: id, status: JobStatus.OPEN },
        data: { status: JobStatus.PAUSED },
      });
    }

    await this.auditLog.record({
      action: 'ADMIN_ORGANIZATION_UPDATED',
      entityType: 'Organization',
      entityId: id,
      actorId: actor.id,
      metadata: { ...input, previousStatus: existing.verificationStatus, previousActive: existing.isActive },
    });

    return {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      website: updated.website,
      isActive: updated.isActive,
      careersEnabled: updated.careersEnabled,
      verificationStatus: updated.verificationStatus,
      workEmail: updated.workEmail,
      workEmailVerifiedAt: updated.workEmailVerifiedAt,
      cacNumber: updated.cacNumber,
      verificationSubmittedAt: updated.verificationSubmittedAt,
      verificationReviewedAt: updated.verificationReviewedAt,
      verificationNote: updated.verificationNote,
      plan: updated.plan,
      maxOpenJobs: updated.maxOpenJobs,
    };
  }

  private mapRequest(item: {
    id: string;
    companyName: string;
    roleTitle: string;
    serviceType: string;
    status: string;
    numberOfProfessionals: number;
    createdAt: Date;
    location?: string;
  }) {
    return {
      id: item.id,
      companyName: item.companyName,
      roleTitle: item.roleTitle,
      serviceType: item.serviceType,
      status: item.status,
      numberOfProfessionals: item.numberOfProfessionals,
      createdAt: item.createdAt,
      location: item.location,
    };
  }
}
