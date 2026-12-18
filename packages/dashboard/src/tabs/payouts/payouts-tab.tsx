import { payoutValue, type Dataset } from '@onlyroi/core';
import { CardBody, CardHeader, GlowFrame, Table, TableScroll, Td, Th } from '@onlyroi/ui';
import { useMemo } from 'react';
import { firmCertificate, payoutCertificate } from '../../certificate/certificate-figures';
import { faceOf } from '../../certificate/firm-face';
import { ShareButton } from '../../certificate/share-button';
import { COPY } from '../../copy';
import { formatDay } from '../../format/date';
import { formatMoney } from '../../format/money';
import { formatPercent } from '../../format/number';
import { useFirmName } from '../../shared/firm-names';
import { PayoutStatusBadge } from '../../shared/status-badges';

export function PayoutsTab({ dataset }: { dataset: Dataset }) {
  const firmName = useFirmName();
  const text = COPY.payouts;
  const columns = text.columns;
  const { rows, accountNumbers, paidFirms } = useMemo(
    () => ({
      // Each firm that has paid something, in the order its name reads.
      paidFirms: [
        ...new Set(dataset.payouts.filter((payout) => payout.status === 'approved').map((p) => p.firm)),
      ].sort(),
      rows: [...dataset.payouts].sort((a, b) => (b.requestedAt ?? '').localeCompare(a.requestedAt ?? '')),
      accountNumbers: new Map(dataset.accounts.map((account) => [account.id, account.externalId])),
    }),
    [dataset],
  );
  return (
    <GlowFrame seamless>
      <CardHeader
        title={text.title}
        action={
          paidFirms.length > 0 ? (
            <div className="flex flex-wrap justify-end gap-2">
              {paidFirms.map((firm) => (
                <ShareButton
                  key={firm}
                  firms={[firm]}
                  fileName={firm}
                  variant="secondary"
                  label={COPY.certificate.shareFirm(firmName(firm))}
                  make={(parts) => firmCertificate(dataset, firm, faceOf(parts, firm), parts.signer)}
                >
                  {COPY.certificate.shareTotal(firmName(firm))}
                </ShareButton>
              ))}
            </div>
          ) : undefined
        }
      />
      <CardBody>
        <TableScroll label={text.title}>
          <Table>
            <thead>
              <tr>
                <Th>{columns.date}</Th>
                <Th>{columns.firm}</Th>
                <Th>{columns.account}</Th>
                <Th>{columns.status}</Th>
                <Th numeric>{columns.listed}</Th>
                <Th numeric>{columns.share}</Th>
                <Th numeric>{columns.received}</Th>
                <Th>
                  <span className="sr-only">{COPY.certificate.share}</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((payout) => (
                <tr key={payout.id}>
                  <Td>{formatDay(payout.requestedAt)}</Td>
                  <Td>{firmName(payout.firm)}</Td>
                  <Td className="tabular-nums">
                    {(payout.accountId && accountNumbers.get(payout.accountId)) ?? COPY.none}
                  </Td>
                  <Td>
                    <PayoutStatusBadge status={payout.status} />
                  </Td>
                  <Td numeric>{formatMoney(payout.listedAmount)}</Td>
                  <Td numeric>{formatPercent(payout.traderShare)}</Td>
                  <Td numeric>{payout.status === 'approved' ? formatMoney(payoutValue(payout)) : COPY.none}</Td>
                  <Td numeric>
                    {payout.status === 'approved' ? (
                      <ShareButton
                        firms={[payout.firm]}
                        fileName={payout.firm}
                        label={COPY.certificate.sharePayout(firmName(payout.firm), formatDay(payout.requestedAt))}
                        make={(parts) => payoutCertificate(dataset, payout, faceOf(parts, payout.firm), parts.signer)}
                      />
                    ) : null}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableScroll>
      </CardBody>
    </GlowFrame>
  );
}
