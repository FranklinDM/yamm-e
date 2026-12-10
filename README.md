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
2. Add variable(s) to To, e.g. `{{Email}}` or `{{FirstName}} {{LastName}} <{{Email}}>`.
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

## Variable syntax

Two syntaxes exist, selected by `extensions.mailmerge.useLegacySyntax` (default `true`, also in the extension preferences).

### Svelte-like syntax

| Syntax                                                  | Description                              |
| ------------------------------------------------------- | ---------------------------------------- |
| `{FirstName}`                                           | Field value.                             |
| `{row['First Name']}`                                   | Field with spaces or special characters. |
| `{Age >= 18 ? 'adult' : 'minor'}`                       | Expression.                              |
| `{#if a}…{:else if b}…{:else}…{/if}`                    | Conditional block.                       |
| `{#each cols as col, i}{col.header}={col.value}{/each}` | Loop (CSV: `cols`, `rows`).              |
| `\{` `\}` or `{'{'}`                                    | Literal braces.                          |

Expressions: string and number literals, `== != === !== > >= < <= && || ! ?: + -`, member access, and `includes startsWith endsWith indexOf toUpperCase toLowerCase trim slice replace` on strings. `==` and ordering compare numerically when both sides are numbers. Missing fields are empty. Anything in braces that is not valid syntax (CSS, JS) is left as is.

Helpers: `number(x)`; CSV `sum avg min max count(start, end, row)`; CardBook `adr email impp tel url adrstreet …(type, index)` and `others(name, index)`.

Legacy `{{name|*|if|then|else}}` becomes `{name.includes('if') ? 'then' : 'else'}`, `{{adr#home#1}}` becomes `{adr('home', 1)}`.

### Legacy syntax

## Variables

| Syntax                         | Description                                                |
| ------------------------------ | ---------------------------------------------------------- |
| `{{name}}`                     | Replaced by value of field `name`.                         |
| `{{name\|if\|then}}`           | If `name` equals `if`, replaced by `then`.                 |
| `{{name\|if\|then\|else}}`     | If `name` equals `if`, replaced by `then`, else by `else`. |
| `{{name\|*\|if\|then\|else}}`  | Contains (regular expression).                             |
| `{{name\|^\|if\|then\|else}}`  | Begins with (regular expression).                          |
| `{{name\|$\|if\|then\|else}}`  | Ends with (regular expression).                            |
| `{{name\|==\|if\|then\|else}}` | Equal to (number).                                         |
| `{{name\|>\|if\|then\|else}}`  | Greater than (number).                                     |
| `{{name\|>=\|if\|then\|else}}` | Greater than or equal to (number).                         |
| `{{name\|<\|if\|then\|else}}`  | Less than (number).                                        |
| `{{name\|<=\|if\|then\|else}}` | Less than or equal to (number).                            |

### Nested variables

Variables can be nested. To create messages only for premium customers, put this in To:

```
{{Premium|x|{{Email}}}}
```

### Pause

Supports fixed pauses, random pauses and variables:

- Fixed: `10` (10 seconds)
- Random: `10-60` (between 10 and 60 seconds)
- Variable: `{{Pause}}`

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

Types: use the "Code" of a type configured in CardBook preferences as first parameter for `adr`, `email`, `impp`, `tel` and `url`:

```
{{adr#home}} {{email#work}} {{impp#home}} {{tel#cell}} {{url#work}}
```

With multiple entries, add a number as second parameter:

```
{{url#home#0}} {{url#home#1}} {{url#home#2}}
```

Custom fields: use the "Field Name" configured in CardBook preferences:

```
{{others#X-CUSTOM1}} {{others#X-CUSTOM2}}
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
{{Attachment}}
C:\{{Attachment}}
C:\PDF\{{Attachment}}
C:\PDF\{{Attachment}},C:\PDF\{{FirstName}}-{{LastName}}.pdf
```

## Batch

- Start: number of first message (optional).
- Stop: number of last message (optional).
- Pause: seconds between messages (optional, variables supported).

## Tips

- **Line breaks**: the editor is HTML-based. Use `<br>`.
- **Links and images**: use "Insert → HTML", e.g. `<a href="{{link}}">` or `<img src="{{image}}">`.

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
