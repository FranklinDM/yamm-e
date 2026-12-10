# Yet Another Mail Merge Extension (YAMM-E)

Populate an email template with data and send personalized emails. Fork of [Mail Merge](https://addons.thunderbird.net/en-US/thunderbird/addon/mail-merge/) by Alexander Bergmann.

Sending one message to many recipients has common problems:

1. Recipients in the To field see each other.
2. Email providers limit the number of recipients in To / Cc / Bcc.
3. The message cannot be personalized.

Mail merge solves these by creating an individual message per recipient from a draft message, locally, with no third-party service.

## Compatibility

| Application | Versions      |
| ----------- | ------------- |
| Thunderbird | 52.0 – 60.*   |
| SeaMonkey   | 2.49          |
| Epyrus      | 2.0.0a1 – 2.* |

## Usage

### Address Book

1. Create a new message ("File → New → Message").
2. Add recipients to To.
3. Add recipients to Cc / Bcc (optional, variables supported).
4. Add Subject and Body (variables supported).
5. Add attachments (optional).
6. Click "File → Mail Merge".
7. Select "Address Book" and check "Deliver Mode".
8. Add individual attachments (optional, variables supported).
9. Set "Start", "Stop" and "Pause" (optional).
10. Click "OK".

### CSV

1. Create a new message ("File → New → Message").
2. Add variable(s) to To, e.g. `{Email}` or `{FirstName} {LastName} <{Email}>`.
3. Add recipients to Cc / Bcc (optional, variables supported).
4. Add Subject and Body (variables supported).
5. Add attachments (optional).
6. Click "File → Mail Merge".
7. Select "CSV" and check "Deliver Mode".
8. Add individual attachments (optional, variables supported).
9. Select "Filename", then set "Character Set", "Field Delimiter" and "Text Delimiter".
10. Set "Start", "Stop" and "Pause" (optional).
11. Click "OK".

The draft message is saved as a template in the current account. Each recipient gets a new message in the Outbox ("Local Folders → Outbox"). Deliver with "File → Send Unsent Messages".

## Variables

Svelte-like syntax.

| Syntax                                                  | Description                              |
| ------------------------------------------------------- | ---------------------------------------- |
| `{FirstName}`                                           | Field value.                             |
| `{row['First Name']}`                                   | Field with spaces or special characters. |
| `{Age >= 18 ? 'adult' : 'minor'}`                       | Expression.                              |
| `{#if a}…{:else if b}…{:else}…{/if}`                    | Conditional block.                       |
| `{#each cols as col, i}{col.header}={col.value}{/each}` | Loop (CSV: `cols`, `rows`).              |
| `\{` `\}` or `{'{'}`                                    | Literal braces.                          |

Expressions: string and number literals, `== != === !== > >= < <= && || ! ?: + -`, member access, and `includes startsWith endsWith indexOf toUpperCase toLowerCase trim slice replace` on strings. `==` and ordering compare numerically when both sides are numbers. Missing fields are empty. Anything in braces that is not valid syntax (CSS, JS) is left as is.

### Helpers

| Helper                                                                                                                   | Source   | Description                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `number(x)`                                                                                                              | all      | Number, `0` if not numeric.                                                                                                                                                                                      |
| `toUpper(x)` `toLower(x)`                                                                                                | all      | Upper or lower case text.                                                                                                                                                                                        |
| `sum avg min max count(start, end, row)`                                                                                 | CSV      | Aggregate numeric cells over a column range. `start` and `end` are a header or 1-based column number (default: first and last column). `row` is a file row index, 0 being the header row (default: current row). |
| `range(start, end)`                                                                                                      | CSV      | Columns in range as `{header, value, index}`, for `{#each}`.                                                                                                                                                     |
| `cell(row, column)`                                                                                                      | CSV      | Value of a column in a file row.                                                                                                                                                                                 |
| `adr email impp tel url adrpostoffice adrextended adrstreet adrlocality adrregion adrpostalcode adrcountry(type, index)` | CardBook | Typed entry.                                                                                                                                                                                                     |
| `others(name, index)`                                                                                                    | CardBook | Custom field.                                                                                                                                                                                                    |

CSV scope: `row` (current row, by header), `cols` (all columns of the current row), `rows` (all file rows, header row first).

### Table rows

The message editor cannot hold text between table rows. To repeat table rows, put the opening and closing blocks alone in a row before and after them. These wrapper rows are removed:

```html
<tr>
  <td colspan="2">{#each range('Exercise 1', 'Exercise 9') as col}</td>
</tr>
<tr>
  <td>{col.header}</td>
  <td>{col.value}</td>
</tr>
<tr>
  <td colspan="2">{/each}</td>
</tr>
```

Examples:

```
{Premium == 'x' ? Email : ''}
{Name.startsWith('Dr') ? 'Dear Doctor' : 'Hello'}
{adr('home', 1)}
{sum('Exercise 1', 'Exercise 9')}
{cell(1, 'Exercise 1')}
```

Recipient fields: prefer single quotes inside braces.

### Pause

Supports fixed pauses, random pauses and variables:

- Fixed: `10` (10 seconds)
- Random: `10-60` (between 10 and 60 seconds)
- Variable: `{Pause}`

## Data sources

### Address Book

Thunderbird properties:

`FirstName`, `LastName`, `DisplayName`, `NickName`, `PrimaryEmail`, `SecondEmail`, `HomePhone`, `WorkPhone`, `FaxNumber`, `PagerNumber`, `CellularNumber`, `HomeAddress`, `HomeAddress2`, `HomeCity`, `HomeState`, `HomeZipCode`, `HomeCountry`, `BirthDay`, `BirthMonth`, `BirthYear`, `JobTitle`, `Department`, `Company`, `WorkAddress`, `WorkAddress2`, `WorkCity`, `WorkState`, `WorkZipCode`, `WorkCountry`, `WebPage1`, `WebPage2`, `Custom1`, `Custom2`, `Custom3`, `Custom4`, `Notes`, `_GoogleTalk`, `_AimScreenName`, `_Yahoo`, `_Skype`, `_QQ`, `_MSN`, `_ICQ`, `_JabberId`, `_IRC`

MoreFunctionsForAddressBook:

`MFFABcustom1`–`MFFABcustom10`, `MFFABemail1`–`MFFABemail5`, `AnniversaryDay`, `AnniversaryMonth`, `AnniversaryYear`

gContactSync:

`ThirdEmail`, `FourthEmail`, `HomeFaxNumber`, `OtherNumber`, `PrimaryEmailType`, `SecondEmailType`, `ThirdEmailType`, `FourthEmailType`, `WorkPhoneType`, `HomePhoneType`, `FaxNumberType`, `CellularNumberType`, `PagerNumberType`, `HomeFaxNumberType`, `OtherNumberType`, `WebPage1Type`, `WebPage2Type`, `Relation0`–`Relation5`, `Relation0Type`–`Relation5Type`

### CardBook

Properties:

`dirPrefId`, `cardurl`, `etag`, `updated`, `deleted`, `created`, `lastname`, `firstname`, `othername`, `prefixname`, `suffixname`, `fn`, `nickname`, `bday`, `gender`, `adr`, `tel`, `email`, `mailer`, `tz`, `geo`, `title`, `role`, `agent`, `org`, `categories`, `note`, `prodid`, `sortstring`, `uid`, `rev`, `url`, `version`, `class1`, `key`, `impp`, `others`, `photo`, `logo`, `sound` (each with `value`, `localURI`, `URI`, `extension`), `kind`, `member`, `dispn`, `dispadr`, `disphomeadr`, `dispworkadr`, `disptel`, `disphometel`, `dispworktel`, `dispcelltel`, `dispemail`, `disphomeemail`, `dispworkemail`, `dispimpp`, `dispurl`, `pgname`, `pg`

Address parts:

`adr`, `adrpostoffice`, `adrextended`, `adrstreet`, `adrlocality`, `adrregion`, `adrpostalcode`, `adrcountry`

Types: use the "Code" of a type configured in CardBook preferences as first argument for `adr`, `email`, `impp`, `tel` and `url`:

```
{adr('home')} {email('work')} {impp('home')} {tel('cell')} {url('work')}
```

With multiple entries, add an index as second argument:

```
{url('home', 0)} {url('home', 1)} {url('home', 2)}
```

Custom fields: use the "Field Name" configured in CardBook preferences:

```
{others('X-CUSTOM1')} {others('X-CUSTOM2')}
```

### CSV

- Records separated by line breaks (`\r`, `\n`, `\r\n`).
- Fields separated by field delimiter (comma, semicolon, colon, tab).
- Fields may be enclosed in text delimiters (double quote, single quote, none).
- Fields with embedded line breaks, field delimiters or text delimiters must be enclosed in text delimiters.
- Embedded text delimiters must be doubled.
- First record must contain column names.

Example:

```csv
FirstName,LastName,Gender,Email,Attachment
John,Doe,m,john.doe@example.com,C:\MyFile.pdf
```

Supported character sets: any supported by Thunderbird, e.g. `UTF-8`, `Windows-1252`.

## Attachments

Attachments can be added in the Mail Merge dialog, variables supported:

```
{Attachment}
C:\{Attachment}
C:\PDF\{Attachment}
C:\PDF\{Attachment},C:\PDF\{FirstName}-{LastName}.pdf
```

## Batch

- Start: number of first message (optional).
- Stop: number of last message (optional).
- Pause: seconds between messages (optional, variables supported).

## Tips

- **Line breaks**: the editor is HTML-based. Use `<br>`.
- **Links and images**: use "Insert → HTML", e.g. `<a href="{link}">` or `<img src="{image}">`.

## Preferences

| Preference                                | Description                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------ |
| `extensions.mailmerge.connections`        | Number of concurrent connections.                                                    |
| `extensions.mailmerge.recipients`         | Recipient threshold for the Recipients Reminder.                                     |
| `extensions.mailmerge.recipientsreminder` | Enable the Recipients Reminder.                                                      |
| `extensions.mailmerge.variablesreminder`  | Enable the Variables Reminder.                                                       |
| `extensions.mailmerge.debug`              | Log debug messages to the Error Console ("Tools → Developer Tools → Error Console"). |
| `mail.compose.other.header`               | Custom headers (Thunderbird 38+). Variables supported.                               |

### Reminders

- **Recipients Reminder**: if the draft has multiple recipients and you click "Send Now" / "Send Later", offers to use mail merge instead.
- **Variables Reminder**: if the draft contains variables and you click "Send Now" / "Send Later", offers to use mail merge instead.

Both can be toggled in the extension preferences.

## Troubleshooting

| Error                                                                   | Check         |
| ----------------------------------------------------------------------- | ------------- |
| `0x80004005 (NS_ERROR_FAILURE) [nsIFile.initWithPath]`                  | Filename      |
| `0x80520012 (NS_ERROR_FILE_NOT_FOUND) [nsIFileInputStream.init]`        | Filename      |
| `0x80500001 [nsIConverterInputStream.init]`                             | Character set |
| `0x8050000e [nsIConverterInputStream.readString]`                       | Character set |
| `0x80004002 (NS_NOINTERFACE) [nsIHTMLEditor.rebuildDocumentFromSource]` | Body          |

## Known limitations

- LDAP address books are not supported.

## License

GNU General Public License, version 3.0. See [LICENSE](LICENSE).
