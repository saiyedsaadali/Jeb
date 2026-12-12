# Broker emails in Jeb (build 6)

Jeb reads trade confirmations from Gmail and turns them into trades, with a preview before Save.

## What is verified
- **KTrade (KASB):** sender `settlement@kasb.com`, subject "AFTER TRADES CONFIRMATION", PDF named `*EQT*`. Read by the KTrade parser (`parseContract`). Tested on real emails.
- **CDC dividends:** sender `eservices@cdspak.com.pk`, subject "Dividend/Zakat", PDF warrant (often password = CNIC without dashes). Read by `divCdc`.

## What is not verified yet
The other brokers in `src/js/invest/broker-registry.js` use the email domain each broker gave PSX in its public list of securities brokers. Nobody has checked which address on that domain sends trade confirmations, or the PDF layout.

For these, Jeb searches the whole domain for emails that have an attachment and a trade-like subject (confirmation, contract, trade, settlement, daily activity, bill, account statement). It reads the PDF with the KTrade parser first, then the generic contract-note parser (`parseGenericCN`), which looks for lines with a PSX symbol, Buy/Sell, quantity and rate. Password PDFs ask for the password once per sync and never save it.

| Broker | Domains searched |
|---|---|
| AKD Securities | akdsecurities.net, akdsl.com |
| Arif Habib Ltd | arifhabibltd.com |
| JS Global Capital | js.com, jsgcl.com |
| Topline Securities | topline.com.pk |
| BMA Capital | bmacapital.com |
| Next Capital | nextcapital.com.pk |
| Foundation Securities | fs.com.pk |
| IGI Finex Securities | igi.com.pk |
| Optimus Capital | ocm.com.pk |
| Intermarket Securities | imsecurities.com.pk |
| Alfalah CLSA | alfalahclsa.com |
| Insight, Taurus, Chase, Pearl, Darson, HMFS, Ismail Iqbal, Adam, Fortune, Aba Ali Habib, EFG Hermes, Standard Capital, Spectrum, Shajar | see the registry file |

## Adding a broker when a user sends a sample
1. Ask the user for one real confirmation email (sender, subject, PDF) with personal numbers hidden.
2. Put the exact sender in the broker's `d` list and, if the subject is unusual, a word in `BRKSUBJ`.
3. If `parseGenericCN` misses trades, add a small parser for that layout and a test with the sample's text lines.
4. Users can also type any sender address in the Gmail dialog; it is searched as is.
