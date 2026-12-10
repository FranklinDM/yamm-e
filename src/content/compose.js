"use strict";
Components.utils.import("resource://gre/modules/Services.jsm");
Components.utils.import("chrome://mailmerge/content/modules/Syntax.jsm");
Components.utils.import(
  "chrome://mailmerge/content/modules/CardbookFields.jsm",
);
Components.utils.import("chrome://mailmerge/content/modules/SyntaxLegacy.jsm");
Components.utils.import("chrome://mailmerge/content/modules/Sources.jsm");
Components.utils.import("chrome://mailmerge/content/modules/Sender.jsm");

var gMsgCompose = window.opener.gMsgCompose;
gMsgCompose.compFields.body = window.opener.mailmerge.editor;

var gProgressListener = {
  onStateChange: function (aWebProgress, aRequest, aStateFlags, aStatus) {
    //mailmerge.debug("gProgressListener: onStateChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aStateFlags + "\n" + aStatus);
  },

  onProgressChange: function (
    aWebProgress,
    aRequest,
    aCurSelfProgress,
    aMaxSelfProgress,
    aCurTotalProgress,
    aMaxTotalProgress,
  ) {
    //mailmerge.debug("gProgressListener: onProgressChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aCurSelfProgress + "\n" + aMaxSelfProgress + "\n" + aCurTotalProgress + "\n" + aMaxTotalProgress);
  },

  onLocationChange: function (aWebProgress, aRequest, aLocation) {
    //mailmerge.debug("gProgressListener: onLocationChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aLocation);
  },

  onStatusChange: function (aWebProgress, aRequest, aStatus, aMessage) {
    //mailmerge.debug("gProgressListener: onStatusChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aStatus + "\n" + aMessage);

    document.getElementById("mailmerge-status").value = aMessage;
    var string = window.opener.document
      .getElementById("bundle_composeMsgs")
      .getString("copyMessageComplete");
    if (string == aMessage) {
      mailmerge.connections--;
    }
  },

  onSecurityChange: function (aWebProgress, aRequest, aState) {
    //mailmerge.debug("gProgressListener: onSecurityChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aState);
  },
};

var mailmerge = {
  init: function () {
    /* prefs start */
    mailmerge.prefs();
    /* prefs end */

    /* dialog start */
    var dialog = "";
    dialog += "source: " + mailmerge.prefs.source + "\n";
    dialog += "delivermode: " + mailmerge.prefs.delivermode + "\n";
    dialog += "attachments: " + mailmerge.prefs.attachments + "\n";
    dialog += "cardbook: " + mailmerge.prefs.cardbook + "\n";
    dialog += "addressbook: " + mailmerge.prefs.addressbook + "\n";
    dialog += "file: " + mailmerge.prefs.file + "\n";
    dialog += "characterset: " + mailmerge.prefs.characterset + "\n";
    dialog += "fielddelimiter: " + mailmerge.prefs.fielddelimiter + "\n";
    dialog += "textdelimiter: " + mailmerge.prefs.textdelimiter + "\n";
    dialog += "start: " + mailmerge.prefs.start + "\n";
    dialog += "stop: " + mailmerge.prefs.stop + "\n";
    dialog += "pause: " + mailmerge.prefs.pause + "\n";
    dialog += "at: " + mailmerge.prefs.at + "\n";
    dialog += "recur: " + mailmerge.prefs.recur + "\n";
    dialog += "every: " + mailmerge.prefs.every + "\n";
    dialog += "connections: " + mailmerge.prefs.connections + "\n";
    dialog += "debug: " + mailmerge.prefs.debug + "\n";
    dialog += "useLegacySyntax: " + mailmerge.prefs.useLegacySyntax + "\n";
    mailmerge.debug("Mail Merge: Dialog" + "\n" + dialog);
    /* dialog end */

    /* debug start */
    mailmerge.debug("Mail Merge: From" + "\n" + gMsgCompose.compFields.from);
    mailmerge.debug("Mail Merge: To" + "\n" + gMsgCompose.compFields.to);
    mailmerge.debug("Mail Merge: Cc" + "\n" + gMsgCompose.compFields.cc);
    mailmerge.debug("Mail Merge: Bcc" + "\n" + gMsgCompose.compFields.bcc);
    mailmerge.debug(
      "Mail Merge: Reply" + "\n" + gMsgCompose.compFields.replyTo,
    );
    mailmerge.debug(
      "Mail Merge: Subject" + "\n" + gMsgCompose.compFields.subject,
    );
    mailmerge.debug("Mail Merge: Body" + "\n" + gMsgCompose.compFields.body);
    /* debug end */

    /* source start */
    switch (mailmerge.prefs.source) {
      case "Cardbook":
        mailmergeSources.cardbook(mailmerge, gMsgCompose, window);
        break;

      case "AddressBook":
        mailmergeSources.addressbook(mailmerge, gMsgCompose, window);
        break;

      case "CSV":
        mailmergeSources.csv(mailmerge, gMsgCompose, window);
        break;

      default:
    }
    /* source end */

    /* batch start */
    mailmerge.start =
      mailmerge.prefs.start == ""
        ? 1
        : Math.max(
            1,
            Math.min(mailmerge.to.length - 1, parseInt(mailmerge.prefs.start)),
          );
    mailmerge.stop =
      mailmerge.prefs.stop == ""
        ? mailmerge.to.length - 1
        : Math.max(
            1,
            Math.min(mailmerge.to.length - 1, parseInt(mailmerge.prefs.stop)),
          );
    mailmerge.index = mailmerge.start - 1;
    /* batch end */

    /* connections start */
    mailmerge.connections = 0;
    /* connections end */

    /* time start */
    var time = new Date();
    mailmerge.time(time, time);
    window.setInterval(function () {
      mailmerge.time(time, new Date());
    }, 1000);
    /* time end */

    window.setTimeout(function () {
      mailmerge.compose();
    }, 50);
  },

  prefs: function () {
    var prefs = Services.prefs.getBranch("extensions.mailmerge.");

    mailmerge.prefs.source = prefs.getCharPref("source");
    mailmerge.prefs.delivermode = prefs.getCharPref("delivermode");
    mailmerge.prefs.attachments = prefs.getCharPref("attachments");
    mailmerge.prefs.characterset = prefs.getCharPref("characterset");
    mailmerge.prefs.fielddelimiter = prefs.getCharPref("fielddelimiter");
    mailmerge.prefs.textdelimiter = prefs.getCharPref("textdelimiter");
    mailmerge.prefs.start = prefs.getCharPref("start");
    mailmerge.prefs.stop = prefs.getCharPref("stop");
    mailmerge.prefs.pause = prefs.getCharPref("pause");
    mailmerge.prefs.at = prefs.getCharPref("at");
    mailmerge.prefs.recur = prefs.getCharPref("recur");
    mailmerge.prefs.every = prefs.getCharPref("every");
    mailmerge.prefs.connections = prefs.getIntPref("connections");
    mailmerge.prefs.debug = prefs.getBoolPref("debug");
    mailmerge.prefs.useLegacySyntax = prefs.getBoolPref("useLegacySyntax");

    try {
      /* Thunderbird 52 */
      mailmerge.prefs.cardbook = prefs.getComplexValue(
        "cardbook",
        Components.interfaces.nsISupportsString,
      ).data;
      mailmerge.prefs.addressbook = prefs.getComplexValue(
        "addressbook",
        Components.interfaces.nsISupportsString,
      ).data;
      mailmerge.prefs.file = prefs.getComplexValue(
        "file",
        Components.interfaces.nsISupportsString,
      ).data;
    } catch (e) {}

    try {
      /* Thunderbird 57 */
      mailmerge.prefs.cardbook = prefs.getStringPref("cardbook");
      mailmerge.prefs.addressbook = prefs.getStringPref("addressbook");
      mailmerge.prefs.file = prefs.getStringPref("file");
    } catch (e) {}
  },

  time: function (start, stop) {
    var time = Math.round((stop - start) / 1000);

    var hours = Math.floor(time / 3600);
    if (hours < 10) {
      hours = "0" + hours;
    }

    var minutes = Math.floor((time % 3600) / 60);
    if (minutes < 10) {
      minutes = "0" + minutes;
    }

    var seconds = Math.floor((time % 3600) % 60);
    if (seconds < 10) {
      seconds = "0" + seconds;
    }

    document.getElementById("mailmerge-time").value =
      hours + ":" + minutes + ":" + seconds;
  },

  update: function () {
    var current = mailmerge.index - mailmerge.start + 1;
    document.getElementById("mailmerge-current").value = current;

    var total = mailmerge.stop - mailmerge.start + 1;
    document.getElementById("mailmerge-total").value = total;

    var progress = Math.round((current / total) * 100);
    document.getElementById("mailmerge-progress").value = progress + " " + "%";
    document.getElementById("mailmerge-progressmeter").value = progress;

    var status = "";
    document.getElementById("mailmerge-status").value = status;
  },

  compose: function () {
    mailmergeSender.compose(mailmerge, gMsgCompose, window);
  },

  send: function (
    from,
    to,
    cc,
    bcc,
    reply,
    subject,
    body,
    attachments,
    at,
    customheaders,
  ) {
    mailmergeSender.send(
      mailmerge,
      gMsgCompose,
      gProgressListener,
      window,
      from,
      to,
      cc,
      bcc,
      reply,
      subject,
      body,
      attachments,
      at,
      customheaders,
    );
  },

  substitute: function (string, object) {
    if (mailmerge.prefs.useLegacySyntax) {
      return substituteLegacy(string, object, mailmerge.prefs.source, {
        split: splitCardbookField,
      });
    }

    return mailmerge.substituteNew(string, object);
  },

  hasVariables: function (string) {
    if (mailmerge.prefs.useLegacySyntax) {
      return string.includes("{{") && string.includes("}}");
    }

    return mailmergeSyntax.hasSyntax(string);
  },

  protect: function (string) {
    if (mailmerge.prefs.useLegacySyntax) {
      return string;
    }

    return mailmergeSyntax.protect(string);
  },

  unprotectAll: function (list) {
    if (mailmerge.prefs.useLegacySyntax) {
      return list;
    }

    return mailmergeSyntax.unprotectAll(list);
  },

  substituteNew: function (string, object) {
    return mailmergeSyntax.substitute(string, object, mailmerge.prefs.source, {
      split: splitCardbookField,
      fileRows: mailmerge.fileRows,
    });
  },

  error: function (string) {
    Services.prompt.alert(window, "Mail Merge: Error", string);
    Services.console.logStringMessage("Mail Merge: Error" + "\n" + string);
    window.close();
  },

  debug: function (string) {
    if (!mailmerge.prefs.debug) {
      return;
    }
    Services.console.logStringMessage(string);
  },
};
