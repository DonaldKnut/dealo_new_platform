'use client';

import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

import type { ContractSpec } from './contract-data';

const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 48,
    paddingHorizontal: 42,
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    lineHeight: 1.5,
    color: '#17211b',
    backgroundColor: '#ffffff',
  },
  headerBand: {
    backgroundColor: '#071f14',
    borderRadius: 8,
    padding: 18,
    marginBottom: 16,
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  brandName: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#9dff6b',
    letterSpacing: 1.2,
  },
  docRef: {
    fontSize: 8,
    color: '#c7ddd1',
  },
  title: {
    fontSize: 15,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
    lineHeight: 1.25,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 8.8,
    color: '#d4e7dc',
    lineHeight: 1.4,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  metaCard: {
    flex: 1,
    backgroundColor: '#f3f8f5',
    borderWidth: 1,
    borderColor: '#d3e5da',
    borderRadius: 6,
    padding: 9,
  },
  metaLabel: {
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    color: '#0f766e',
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  metaValue: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#071f14',
  },
  metaSub: {
    fontSize: 7.5,
    color: '#4b5d53',
    marginTop: 2,
  },
  scheduleBox: {
    borderWidth: 1,
    borderColor: '#0f766e',
    borderRadius: 6,
    padding: 12,
    backgroundColor: '#f7fbf9',
    marginBottom: 16,
  },
  scheduleTitle: {
    fontSize: 10.5,
    fontFamily: 'Helvetica-Bold',
    color: '#071f14',
    marginBottom: 4,
  },
  scheduleSummary: {
    fontSize: 8.5,
    color: '#37483e',
    marginBottom: 8,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#071f14',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  thItem: {
    width: '32%',
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
  thPurpose: {
    width: '52%',
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
  thAmount: {
    width: '16%',
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#9dff6b',
    textAlign: 'right',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#dcebe2',
  },
  tdItem: {
    width: '32%',
    fontSize: 8.3,
    fontFamily: 'Helvetica-Bold',
    color: '#071f14',
    paddingRight: 6,
  },
  tdPurpose: {
    width: '52%',
    fontSize: 8,
    color: '#37483e',
    paddingRight: 6,
  },
  tdAmount: {
    width: '16%',
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#0f766e',
    textAlign: 'right',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 7,
    paddingHorizontal: 8,
  },
  totalLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#071f14',
  },
  totalAmount: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#0f766e',
  },
  section: {
    marginBottom: 12,
  },
  sectionHeading: {
    fontSize: 10.5,
    fontFamily: 'Helvetica-Bold',
    color: '#071f14',
    marginBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#e2ece6',
    paddingBottom: 3,
  },
  paragraph: {
    fontSize: 9,
    color: '#26352c',
    marginBottom: 5,
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom: 3,
    paddingLeft: 6,
  },
  bulletDot: {
    width: 10,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#0f766e',
  },
  bulletText: {
    flex: 1,
    fontSize: 8.8,
    color: '#26352c',
  },
  signatureGrid: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: '#cbdcd2',
    paddingTop: 14,
  },
  sigBox: {
    flex: 1,
    backgroundColor: '#f8fbf9',
    borderWidth: 1,
    borderColor: '#dcebe2',
    borderRadius: 6,
    padding: 10,
  },
  sigTitle: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#071f14',
    marginBottom: 14,
  },
  sigLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#7b9485',
    marginBottom: 4,
    height: 14,
  },
  sigCaption: {
    fontSize: 7.5,
    color: '#52665b',
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 42,
    right: 42,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e4ede8',
    paddingTop: 6,
    fontSize: 7.5,
    color: '#5c7065',
  },
});

export function ContractPdfDocument({ spec }: { spec: ContractSpec }) {
  return (
    <Document
      title={spec.fullTitle}
      author="Dealo Talent Network"
      subject={`${spec.shortTitle} — Verification Fee & Service Terms`}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.headerBand}>
          <View style={styles.brandRow}>
            <Text style={styles.brandName}>DEALO TALENT NETWORK</Text>
            <Text style={styles.docRef}>
              Ref: {spec.docRef} · Effective {spec.effectiveDate}
            </Text>
          </View>
          <Text style={styles.title}>{spec.fullTitle}</Text>
          <Text style={styles.subtitle}>{spec.subtitle}</Text>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Annual Verification Pass</Text>
            <Text style={styles.metaValue}>{spec.verificationFee}</Text>
            <Text style={styles.metaSub}>{spec.validityLabel}</Text>
          </View>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Replacement Protection</Text>
            <Text style={styles.metaValue}>{spec.replacementWarranty}</Text>
            <Text style={styles.metaSub}>Backed by 6-point verified vetting</Text>
          </View>
        </View>

        <View style={styles.scheduleBox} wrap={false}>
          <Text style={styles.scheduleTitle}>{spec.feeBreakdownTitle}</Text>
          <Text style={styles.scheduleSummary}>{spec.feeBreakdownSummary}</Text>

          <View style={styles.tableHeader}>
            <Text style={styles.thItem}>Allocation</Text>
            <Text style={styles.thPurpose}>What It Funds</Text>
            <Text style={styles.thAmount}>Amount</Text>
          </View>

          {spec.feeItems.map((row) => (
            <View key={row.item} style={styles.tableRow}>
              <Text style={styles.tdItem}>{row.item}</Text>
              <Text style={styles.tdPurpose}>{row.purpose}</Text>
              <Text style={styles.tdAmount}>{row.amount}</Text>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Annual Verification &amp; Onboarding Pass (12 Months)</Text>
            <Text style={styles.totalAmount}>{spec.verificationFee}</Text>
          </View>
        </View>

        {spec.sections.map((sec) => (
          <View key={sec.heading} style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading}>{sec.heading}</Text>
            {sec.paragraphs.map((p, idx) => (
              <Text key={idx} style={styles.paragraph}>
                {p}
              </Text>
            ))}
            {sec.bullets?.map((b, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{b}</Text>
              </View>
            ))}
          </View>
        ))}

        <View style={styles.signatureGrid} wrap={false}>
          <View style={styles.sigBox}>
            <Text style={styles.sigTitle}>FOR: DEALO TALENT NETWORK</Text>
            <View style={styles.sigLine} />
            <Text style={styles.sigCaption}>Authorised Signatory · Operations &amp; Compliance</Text>
            <View style={styles.sigLine} />
            <Text style={styles.sigCaption}>Date</Text>
          </View>
          <View style={styles.sigBox}>
            <Text style={styles.sigTitle}>FOR: VERIFIED CLIENT ORGANIZATION</Text>
            <View style={styles.sigLine} />
            <Text style={styles.sigCaption}>Authorised Signatory · Name &amp; Title</Text>
            <View style={styles.sigLine} />
            <Text style={styles.sigCaption}>Company Name, CAC RC/BN &amp; Date</Text>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text>Dealo Talent Network · {spec.shortTitle} ({spec.docRef})</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
