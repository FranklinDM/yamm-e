"use strict";

Components.utils.import("resource://gre/modules/Services.jsm");
Components.utils.import("resource:///modules/jsmime.jsm");
Components.utils.import("resource:///modules/mailServices.js");

var EXPORTED_SYMBOLS = ["mailmergeSender"];

function compose(mailmerge, gMsgCompose, window) {
  if (mailmerge.connections == mailmerge.prefs.connections) {
    window.setTimeout(function () {
      mailmerge.compose();
    }, 50);
    return;
  }

  /* update start */
  mailmerge.update();
  /* update end */

  /* index start */
  mailmerge.index++;
  if (mailmerge.index > mailmerge.stop) {
    window.setTimeout(function () {
      window.close();
    }, 1000);
    return;
  }
  /* index end */

  /* object start */
  var object = mailmerge.object[mailmerge.index];
  /* object end */

  /* from start */
  try {
    var from = gMsgCompose.compFields.from;
    from = jsmime.headerparser.decodeRFC2047Words(from);
    from = from.replace(new RegExp('<"', "g"), "<");
    from = from.replace(new RegExp('">', "g"), ">");
    from = mailmerge.substitute(from, object);
    from = MailServices.headerParser.makeFromDisplayAddress(from);
    from = MailServices.headerParser.makeMimeHeader(from, from.length);
  } catch (e) {}
  /* from end */

  /* to start */
  try {
    var to = mailmerge.to[mailmerge.index];
    to = jsmime.headerparser.decodeRFC2047Words(to);
    to = to.replace(new RegExp('<"', "g"), "<");
    to = to.replace(new RegExp('">', "g"), ">");
    to = mailmerge.substitute(to, object);
    to = MailServices.headerParser.makeFromDisplayAddress(to);
    to = MailServices.headerParser.makeMimeHeader(to, to.length);
  } catch (e) {}
  /* to end */

  /* cc start */
  try {
    var cc = gMsgCompose.compFields.cc;
    cc = jsmime.headerparser.decodeRFC2047Words(cc);
    cc = cc.replace(new RegExp('<"', "g"), "<");
    cc = cc.replace(new RegExp('">', "g"), ">");
    cc = mailmerge.substitute(cc, object);
    cc = MailServices.headerParser.makeFromDisplayAddress(cc);
    cc = MailServices.headerParser.makeMimeHeader(cc, cc.length);
  } catch (e) {}
  /* cc end */

  /* bcc start */
  try {
    var bcc = gMsgCompose.compFields.bcc;
    bcc = jsmime.headerparser.decodeRFC2047Words(bcc);
    bcc = bcc.replace(new RegExp('<"', "g"), "<");
    bcc = bcc.replace(new RegExp('">', "g"), ">");
    bcc = mailmerge.substitute(bcc, object);
    bcc = MailServices.headerParser.makeFromDisplayAddress(bcc);
    bcc = MailServices.headerParser.makeMimeHeader(bcc, bcc.length);
  } catch (e) {}
  /* bcc end */

  /* reply start */
  try {
    var reply = gMsgCompose.compFields.replyTo;
    reply = jsmime.headerparser.decodeRFC2047Words(reply);
    reply = reply.replace(new RegExp('<"', "g"), "<");
    reply = reply.replace(new RegExp('">', "g"), ">");
    reply = mailmerge.substitute(reply, object);
    reply = MailServices.headerParser.makeFromDisplayAddress(reply);
    reply = MailServices.headerParser.makeMimeHeader(reply, reply.length);
  } catch (e) {}
  /* reply end */

  /* subject start */
  var subject = gMsgCompose.compFields.subject;
  subject = mailmerge.substitute(subject, object);
  /* subject end */

  /* body start */
  var body = gMsgCompose.compFields.body;
  body = body.replace(new RegExp("%7B", "g"), "{");
  body = body.replace(new RegExp("%7C", "g"), "|");
  body = body.replace(new RegExp("%7D", "g"), "}");
  body = mailmerge.substitute(body, object);
  /* body end */

  /* attachments start */
  var attachments = mailmerge.prefs.attachments;
  attachments = mailmerge.substitute(attachments, object);
  /* attachments end */

  /* at start */
  var at = mailmerge.prefs.at;
  at = mailmerge.substitute(at, object);
  /* at end */

  /* customheaders start */
  var customheaders = [];
  try {
    /* Thunderbird */
    var header = Services.prefs
      .getCharPref("mail.compose.other.header")
      .split(",");
    for (var i = 0; i < header.length; i++) {
      if (gMsgCompose.compFields.hasHeader(header[i])) {
        customheaders.push({
          name: header[i],
          value: mailmerge.substitute(
            gMsgCompose.compFields.getHeader(header[i]),
            object,
          ),
        });
      }
    }
  } catch (e) {}
  /* customheaders end */

  /* pause start */
  var pause = mailmerge.prefs.pause;
  pause = mailmerge.substitute(pause, object);
  pause = pause.split("-").sort();
  pause[0] = parseInt(pause[0]) || "";
  pause[1] = parseInt(pause[1]) || "";
  pause =
    pause[0] == ""
      ? 50
      : Math.floor(
          Math.random() * ((pause[1] || pause[0]) - pause[0] + 1) + pause[0],
        ) * 1000;
  /* pause end */

  window.setTimeout(function () {
    mailmerge.send(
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
  }, pause);
}

function send(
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
) {
  /* update start */
  mailmerge.update();
  /* update end */

  /* progress start */
  var progress = Components.classes[
    "@mozilla.org/messenger/progress;1"
  ].createInstance(Components.interfaces.nsIMsgProgress);
  progress.registerListener(gProgressListener);
  /* progress end */

  /* compfields start */
  var compFields = Components.classes[
    "@mozilla.org/messengercompose/composefields;1"
  ].createInstance(Components.interfaces.nsIMsgCompFields);
  /* compfields end */

  /* composeparams start */
  var composeParams = Components.classes[
    "@mozilla.org/messengercompose/composeparams;1"
  ].createInstance(Components.interfaces.nsIMsgComposeParams);
  composeParams.type = Components.interfaces.nsIMsgCompType.New;
  composeParams.format = gMsgCompose.composeHTML
    ? Components.interfaces.nsIMsgCompFormat.HTML
    : Components.interfaces.nsIMsgCompFormat.PlainText;
  composeParams.identity = gMsgCompose.identity;
  composeParams.composeFields = compFields;
  /* composeparams end */

  /* compose start */
  var compose = Components.classes[
    "@mozilla.org/messengercompose/compose;1"
  ].createInstance(Components.interfaces.nsIMsgCompose);
  compose.initialize(composeParams);
  /* compose end */

  /* compfields start */
  compFields.from = from;
  compFields.to = to;
  compFields.cc = cc;
  compFields.bcc = bcc;
  compFields.replyTo = reply;
  compFields.subject = subject;
  /* compfields end */

  /* compfields start */
  compFields.attachVCard = gMsgCompose.compFields.attachVCard;
  compFields.characterSet = gMsgCompose.compFields.characterSet;
  compFields.DSN = gMsgCompose.compFields.DSN;
  compFields.organization = gMsgCompose.compFields.organization;
  compFields.priority = gMsgCompose.compFields.priority;
  compFields.returnReceipt = gMsgCompose.compFields.returnReceipt;
  compFields.securityInfo = gMsgCompose.compFields.securityInfo;
  /* compfields end */

  /* customheaders start */
  try {
    /* Thunderbird */
    for (var i = 0; i < customheaders.length; i++) {
      compFields.setHeader(customheaders[i].name, customheaders[i].value);
    }
  } catch (e) {}
  /* customheaders end */

  /* sendlater start */
  if (
    mailmerge.prefs.delivermode == "SaveAsDraft" &&
    window.opener.Sendlater3Util &&
    at
  ) {
    try {
      Components.utils.import("resource://sendlater3/dateparse.jsm");

      var recur = mailmerge.prefs.recur;
      if (recur == "monthly") {
        recur += " " + sendlater3DateParse(at).getDate();
      }
      if (recur == "yearly") {
        recur +=
          " " +
          sendlater3DateParse(at).getMonth() +
          " " +
          sendlater3DateParse(at).getDate();
      }

      var every = mailmerge.prefs.every;
      if (every) {
        every = " " + "/" + " " + parseInt(every);
      }

      try {
        /* Thunderbird */
        compFields.setHeader(
          "X-Send-Later-At",
          window.opener.Sendlater3Util.FormatDateTime(
            sendlater3DateParse(at),
            true,
          ),
        );
        compFields.setHeader(
          "X-Send-Later-Uuid",
          window.opener.Sendlater3Util.getInstanceUuid(),
        );
        compFields.setHeader("X-Send-Later-Recur", recur + every);
      } catch (e) {}

      try {
        /* SeaMonkey */
        compFields.otherRandomHeaders +=
          "X-Send-Later-At: " +
          window.opener.Sendlater3Util.FormatDateTime(
            sendlater3DateParse(at),
            true,
          ) +
          "\r\n";
        compFields.otherRandomHeaders +=
          "X-Send-Later-Uuid: " +
          window.opener.Sendlater3Util.getInstanceUuid() +
          "\r\n";
        compFields.otherRandomHeaders +=
          "X-Send-Later-Recur: " + recur + every + "\r\n";
      } catch (e) {}
    } catch (e) {
      window.setTimeout(function () {
        mailmerge.error(e);
      }, 1000);
      return;
    }
  }
  /* sendlater end */

  /* attachments start */
  var bucket = window.opener.document.getElementById("attachmentBucket");
  for (var i = 0; i < bucket.itemCount; i++) {
    try {
      compFields.addAttachment(bucket.getItemAtIndex(i).attachment);
    } catch (e) {
      window.setTimeout(function () {
        mailmerge.error(e);
      }, 1000);
      return;
    }
  }
  /* attachments end */

  /* attachments start */
  var objPattern = new RegExp('("[^"]+"|[^",]+)', "g");
  var arrMatches = [];
  while ((arrMatches = objPattern.exec(attachments))) {
    try {
      var file = arrMatches[0];

      /* compatibility start */
      file = file.replace(new RegExp('"', "g"), "");
      file = file.replace(new RegExp("\\s+$", "g"), "");
      file = file.replace(new RegExp("^\\s+", "g"), "");
      file = file.replace(new RegExp("^file\:\/\/", "g"), "");
      /* compatibility end */

      var localFile = Components.classes[
        "@mozilla.org/file/local;1"
      ].createInstance(Components.interfaces.nsIFile);
      localFile.initWithPath(file);

      if (!localFile.exists() || !localFile.isFile()) {
        continue;
      }

      var attachment = Components.classes[
        "@mozilla.org/messengercompose/attachment;1"
      ].createInstance(Components.interfaces.nsIMsgAttachment);
      attachment.url = "file://" + file;

      compFields.addAttachment(attachment);
    } catch (e) {}
  }
  /* attachments end */

  /* delivermode start */
  var delivermode;
  switch (mailmerge.prefs.delivermode) {
    case "SaveAsDraft":
      delivermode = Components.interfaces.nsIMsgCompDeliverMode.SaveAsDraft;
      break;

    case "Later":
      delivermode = Components.interfaces.nsIMsgCompDeliverMode.Later;
      break;

    case "Now":
      delivermode = Components.interfaces.nsIMsgCompDeliverMode.Now;
      break;

    default:
  }
  /* delivermode end */

  /* format start */
  var format = window.opener.DetermineHTMLAction(
    window.opener.DetermineConvertibility(),
  );
  switch (format) {
    case Components.interfaces.nsIMsgCompSendFormat.Both:
      compFields.forcePlainText = false;
      compFields.useMultipartAlternative = true;
      break;

    case Components.interfaces.nsIMsgCompSendFormat.HTML:
      compFields.forcePlainText = false;
      compFields.useMultipartAlternative = false;
      break;

    case Components.interfaces.nsIMsgCompSendFormat.PlainText:
      compFields.forcePlainText = true;
      compFields.useMultipartAlternative = false;
      break;

    default:
  }
  /* format end */

  /* editor start */
  try {
    compose.initEditor(gMsgCompose.editor, window.opener.content);

    compose.editor.QueryInterface(Components.interfaces.nsIHTMLEditor);
    compose.editor.rebuildDocumentFromSource(body);
  } catch (e) {
    window.setTimeout(function () {
      mailmerge.error(e);
    }, 1000);
    return;
  }
  /* editor end */

  try {
    mailmerge.connections++;
    compose.SendMsg(
      delivermode,
      window.opener.getCurrentIdentity(),
      window.opener.getCurrentAccountKey(),
      null,
      progress,
    );
  } catch (e) {
    window.setTimeout(function () {
      mailmerge.error(e);
    }, 1000);
    return;
  }

  /* editor start */
  try {
    gMsgCompose.editor.QueryInterface(Components.interfaces.nsIHTMLEditor);
    gMsgCompose.editor.rebuildDocumentFromSource(gMsgCompose.compFields.body);
  } catch (e) {
    window.setTimeout(function () {
      mailmerge.error(e);
    }, 1000);
    return;
  }
  /* editor end */

  window.setTimeout(function () {
    mailmerge.compose();
  }, 50);
}

var mailmergeSender = {
  compose: compose,
  send: send,
};
