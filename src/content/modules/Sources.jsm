"use strict";

Components.utils.import("resource:///modules/jsmime.jsm");
Components.utils.import("chrome://mailmerge/content/modules/CsvParser.jsm");

var EXPORTED_SYMBOLS = ["mailmergeSources"];

function cardbook(mailmerge, gMsgCompose, window) {
  mailmerge.to = [""];
  mailmerge.object = [""];

  /* to start */
  var to = gMsgCompose.compFields.to;
  to = jsmime.headerparser.decodeRFC2047Words(to);
  to = mailmerge.protect(to);
  to = gMsgCompose.compFields.splitRecipients(to, false, {});
  to = mailmerge.unprotectAll(to);
  /* to end */

  /* array start */
  for (var i = 0; i < to.length; i++) {
    if (mailmerge.hasVariables(to[i])) {
      /* cardbook start */
      try {
        Components.utils.import(
          "chrome://cardbook/content/cardbookRepository.js",
        );

        var accounts = cardbookRepository.cardbookAccounts;
        for (var j = 0; j < accounts.length; j++) {
          var account = accounts[j];
          if (account[1] && account[5] && account[6] != "SEARCH") {
            if (
              mailmerge.prefs.cardbook &&
              mailmerge.prefs.cardbook != account[4]
            ) {
              continue;
            }

            var cards =
              cardbookRepository.cardbookDisplayCards[account[4]].cards ||
              cardbookRepository.cardbookDisplayCards[account[4]];
            for (var k = 0; k < cards.length; k++) {
              var recipient = to[i];
              recipient = recipient.replace(new RegExp(" <>", "g"), "");
              recipient = mailmerge.substitute(recipient, cards[k]);

              if (recipient.includes("@")) {
                mailmerge.to.push(recipient);
                mailmerge.object.push(cards[k]);
              }
            }
          }
        }
      } catch (e) {
        window.setTimeout(function () {
          mailmerge.error(e);
        }, 1000);
        return;
      }
      /* cardbook end */
    }

    if (to[i].includes("@")) {
      var objPattern = new RegExp("\\s*(?:(.*) <(.*)>|(.*))\\s*", "g");
      var arrMatches = objPattern.exec(to[i]);
      arrMatches = arrMatches[2] || arrMatches[3];

      /* cardbook start */
      try {
        Components.utils.import(
          "chrome://cardbook/content/cardbookRepository.js",
        );

        var accounts = cardbookRepository.cardbookAccounts;
        for (var j = 0; j < accounts.length; j++) {
          var account = accounts[j];
          if (account[1] && account[5] && account[6] != "SEARCH") {
            if (
              mailmerge.prefs.cardbook &&
              mailmerge.prefs.cardbook != account[4]
            ) {
              continue;
            }

            var cards =
              cardbookRepository.cardbookDisplayCards[account[4]].cards ||
              cardbookRepository.cardbookDisplayCards[account[4]];
            var card = cards.filter(function (element) {
              for (var i = 0; i < element.email.length; i++) {
                if (
                  element.email[i][0][0].toLowerCase() ==
                  arrMatches.toLowerCase()
                ) {
                  return true;
                }
              }
            })[0];
            if (card) {
              break;
            }
          }
        }
      } catch (e) {
        window.setTimeout(function () {
          mailmerge.error(e);
        }, 1000);
        return;
      }
      /* cardbook end */

      mailmerge.to.push(to[i]);
      mailmerge.object.push(card);
    }
  }
  /* array end */
}

function addressbook(mailmerge, gMsgCompose, window) {
  mailmerge.to = [""];
  mailmerge.object = [""];

  /* to start */
  var to = gMsgCompose.compFields.to;
  to = jsmime.headerparser.decodeRFC2047Words(to);
  to = mailmerge.protect(to);
  to = gMsgCompose.compFields.splitRecipients(to, false, {});
  to = mailmerge.unprotectAll(to);
  /* to end */

  /* array start */
  for (var i = 0; i < to.length; i++) {
    if (mailmerge.hasVariables(to[i])) {
      /* addressbook start */
      try {
        var addressbooks = Components.classes[
          "@mozilla.org/abmanager;1"
        ].getService(Components.interfaces.nsIAbManager).directories;
        while (addressbooks.hasMoreElements()) {
          try {
            var addressbook = addressbooks.getNext();
            addressbook.QueryInterface(Components.interfaces.nsIAbDirectory);

            if (
              mailmerge.prefs.addressbook &&
              mailmerge.prefs.addressbook != addressbook.uuid
            ) {
              continue;
            }

            var cards = addressbook.childCards;
            while (cards.hasMoreElements()) {
              var card = cards.getNext();
              card.QueryInterface(Components.interfaces.nsIAbCard);

              if (card.isMailList) {
                continue;
              }

              var recipient = to[i];
              recipient = recipient.replace(new RegExp(" <>", "g"), "");
              recipient = mailmerge.substitute(recipient, card);

              if (recipient.includes("@")) {
                mailmerge.to.push(recipient);
                mailmerge.object.push(card);
              }
            }
          } catch (e) {}
        }
      } catch (e) {
        window.setTimeout(function () {
          mailmerge.error(e);
        }, 1000);
        return;
      }
      /* addressbook end */
    }

    if (to[i].includes("@")) {
      var objPattern = new RegExp("\\s*(?:(.*) <(.*)>|(.*))\\s*", "g");
      var arrMatches = objPattern.exec(to[i]);
      arrMatches = arrMatches[2] || arrMatches[3];

      /* addressbook start */
      try {
        var addressbooks = Components.classes[
          "@mozilla.org/abmanager;1"
        ].getService(Components.interfaces.nsIAbManager).directories;
        while (addressbooks.hasMoreElements()) {
          try {
            var addressbook = addressbooks.getNext();
            addressbook.QueryInterface(Components.interfaces.nsIAbDirectory);

            if (
              mailmerge.prefs.addressbook &&
              mailmerge.prefs.addressbook != addressbook.uuid
            ) {
              continue;
            }

            var card = addressbook.getCardFromProperty(
              "PrimaryEmail",
              arrMatches,
              false,
            );
            if (card) {
              break;
            }
          } catch (e) {}
        }
      } catch (e) {
        window.setTimeout(function () {
          mailmerge.error(e);
        }, 1000);
        return;
      }
      /* addressbook end */

      mailmerge.to.push(to[i]);
      mailmerge.object.push(card);
    }
  }
  /* array end */
}

function csv(mailmerge, gMsgCompose, window) {
  mailmerge.to = [""];
  mailmerge.object = [""];

  /* file start */
  try {
    /* compatibility start */
    mailmerge.prefs.file = mailmerge.prefs.file.replace(
      new RegExp('"', "g"),
      "",
    );
    mailmerge.prefs.file = mailmerge.prefs.file.replace(
      new RegExp("\\s+$", "g"),
      "",
    );
    mailmerge.prefs.file = mailmerge.prefs.file.replace(
      new RegExp("^\\s+", "g"),
      "",
    );
    mailmerge.prefs.file = mailmerge.prefs.file.replace(
      new RegExp("^file\:\/\/", "g"),
      "",
    );
    /* compatibility end */

    var localFile = Components.classes[
      "@mozilla.org/file/local;1"
    ].createInstance(Components.interfaces.nsIFile);
    localFile.initWithPath(mailmerge.prefs.file);

    var fileInputStream = Components.classes[
      "@mozilla.org/network/file-input-stream;1"
    ].createInstance(Components.interfaces.nsIFileInputStream);
    fileInputStream.init(localFile, -1, 0, 0);

    var converterInputStream = Components.classes[
      "@mozilla.org/intl/converter-input-stream;1"
    ].createInstance(Components.interfaces.nsIConverterInputStream);
    converterInputStream.init(
      fileInputStream,
      mailmerge.prefs.characterset,
      0,
      0,
    );

    var file = "",
      string = {};
    while (converterInputStream.readString(4096, string) != 0) {
      file += string.value;
    }

    converterInputStream.close();
  } catch (e) {
    window.setTimeout(function () {
      mailmerge.error(e);
    }, 1000);
    return;
  }
  /* file end */

  mailmerge.debug("Mail Merge: File" + "\n" + file);
  file = parseCsv(
    file,
    mailmerge.prefs.fielddelimiter,
    mailmerge.prefs.textdelimiter,
  );
  mailmerge.fileRows = file;

  /* array start */
  for (var row = 1; row < file.length; row++) {
    /* object start */
    var object = {};
    var cols = [];
    for (var column = 0; column < file[0].length; column++) {
      cols.push({
        header: file[0][column] || "",
        value: file[row][column] || "",
      });
      if (file[0][column] == "") {
        continue;
      }
      object[file[0][column]] = file[row][column] || "";
    }
    Object.defineProperty(object, "__cols", { value: cols, enumerable: false });
    /* object end */

    /* to start */
    var to = gMsgCompose.compFields.to;
    to = jsmime.headerparser.decodeRFC2047Words(to);
    to = mailmerge.substitute(to, object);
    /* to end */

    if (to.includes("@")) {
      mailmerge.to.push(to);
      mailmerge.object.push(object);
    }
  }
  /* array end */
}

var mailmergeSources = {
  cardbook: cardbook,
  addressbook: addressbook,
  csv: csv,
};
