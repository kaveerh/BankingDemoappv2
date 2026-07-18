import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { formatRand } from '../design/theme';

/**
 * Human-readable filenames are a spec hard-rule (anti-pattern fix):
 *   Payment Advice - {Beneficiary} - {yyyy-MM-dd}.pdf
 *   Statement - {Account nickname} - {Month yyyy}.pdf
 * Documents open directly — never password-protected.
 */

function baseHtml(title: string, rows: [string, string][], footnote: string) {
  const body = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;color:#6E827F;font-size:13px">${k}</td>` +
        `<td style="padding:10px 0;text-align:right;font-weight:600;color:#0E1413;font-size:15px">${v}</td></tr>`,
    )
    .join('');
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
  <body style="font-family:-apple-system,Roboto,sans-serif;margin:0;padding:32px;background:#fff;color:#0E1413">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:24px">
      <div style="width:40px;height:40px;border-radius:10px;background:#0B6E66;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800">V</div>
      <div><div style="font-weight:800;font-size:18px">Vault</div><div style="color:#6E827F;font-size:12px">${title}</div></div>
    </div>
    <hr style="border:none;border-top:1px solid #E3E9E8"/>
    <table style="width:100%;border-collapse:collapse">${body}</table>
    <hr style="border:none;border-top:1px solid #E3E9E8;margin-top:24px"/>
    <p style="color:#6E827F;font-size:11px;margin-top:16px">${footnote}</p>
  </body></html>`;
}

async function generateAndShare(html: string, filename: string) {
  const { uri } = await Print.printToFileAsync({ html });
  // Rename to the friendly, human-readable filename (spec requirement)
  let shareUri = uri;
  try {
    const src = new File(uri);
    const dest = new File(Paths.cache, filename);
    if (dest.exists) dest.delete();
    src.copy(dest);
    shareUri = dest.uri;
  } catch {
    shareUri = uri;
  }
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(shareUri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: filename });
  }
  return shareUri;
}

export async function sharePaymentAdvice(input: {
  beneficiary: string;
  amountCents: number;
  fromAccount: string;
  theirRef: string;
  myRef: string;
  date?: Date;
}) {
  const date = input.date ?? new Date();
  const yyyyMmDd = date.toISOString().slice(0, 10);
  const filename = `Payment Advice - ${input.beneficiary} - ${yyyyMmDd}.pdf`;
  const html = baseHtml(
    'Proof of payment',
    [
      ['Paid to', input.beneficiary],
      ['Amount', formatRand(input.amountCents)],
      ['From account', input.fromAccount],
      ['Their reference', input.theirRef],
      ['My reference', input.myRef],
      ['Date', date.toLocaleDateString('en-ZA', { day: '2-digit', month: 'long', year: 'numeric' })],
      ['Fees', 'R0.00'],
      ['Status', 'Successful'],
    ],
    'This is a system-generated proof of payment from Vault. No password required.',
  );
  return generateAndShare(html, filename);
}

export async function openStatement(accountNickname: string, month: string) {
  const filename = `Statement - ${accountNickname} - ${month}.pdf`;
  const html = baseHtml(
    `Monthly statement · ${month}`,
    [
      ['Account', accountNickname],
      ['Opening balance', formatRand(4210050)],
      ['Total in', formatRand(3850000)],
      ['Total out', formatRand(3760905)],
      ['Closing balance', formatRand(4299145)],
      ['Period', month],
    ],
    'Vault statement. Opens directly behind biometric — no document password.',
  );
  return generateAndShare(html, filename);
}
