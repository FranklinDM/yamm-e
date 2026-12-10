var mailmergeOverlay = {
	
	action: null,
	delivermode: null,
	format: null,
	attachments: null,
	filename: null,
	characterset: null,
	fielddelimiter: null,
	textdelimiter: null,
	start: null,
	stop: null,
	debug: null,
	
	mailmerge: function() {
		
		/* dialog start */
		var params = { accept: false }
		window.openDialog("chrome://mailmerge/content/dialog.xul", "_blank", "chrome,dialog,modal,centerscreen", params);
		if(params.accept) {
			
			mailmergeOverlay.prefs();
			
			var dialog = "";
			dialog += "action: " + mailmergeOverlay.action + "\n";
			dialog += "delivermode: " + mailmergeOverlay.delivermode + "\n";
			dialog += "format: " + mailmergeOverlay.format + "\n";
			dialog += "attachments: " + mailmergeOverlay.attachments + "\n";
			dialog += "filename: " + mailmergeOverlay.filename + "\n";
			dialog += "characterset: " + mailmergeOverlay.characterset + "\n";
			dialog += "fielddelimiter: " + mailmergeOverlay.fielddelimiter + "\n";
			dialog += "textdelimiter: " + mailmergeOverlay.textdelimiter + "\n";
			dialog += "start: " + mailmergeOverlay.start + "\n";
			dialog += "stop: " + mailmergeOverlay.stop + "\n";
			mailmergeOverlay.dump("Mail Merge: Dialog" + "\n" + dialog);
			
			if(mailmergeOverlay.action == "massmail") {
				mailmergeOverlay.massmail();
			}
			if(mailmergeOverlay.action == "personalmail") {
				mailmergeOverlay.personalmail();
			}
			
		}
		/* dialog end */
		
	},
	
	massmail: function() {
		
		SaveAsTemplate();
		
		/* to start */
		var to = gMsgCompose.compFields.to;
		to = to.replace(new RegExp('"', 'g'), '');
		/* to end */
		
		/* editor start */
		var editor = GetCurrentEditor().rootElement.innerHTML;
		editor = editor.replace(new RegExp('  ', 'g'), '');
		editor = editor.replace(new RegExp('\n', 'g'), ' ');
		editor = editor.replace(new RegExp('%7B', 'g'), '{');
		editor = editor.replace(new RegExp('%7C', 'g'), '|');
		editor = editor.replace(new RegExp('%7D', 'g'), '}');
		mailmergeOverlay.dump("Mail Merge: Editor" + "\n" + editor);
		/* editor end */
		
		/* compose start */
		var to = to.split(",");
		var start = (mailmergeOverlay.start == "") ? 0 : parseInt(mailmergeOverlay.start) - 1;
		var stop = (mailmergeOverlay.stop == "") ? to.length - 1 : parseInt(mailmergeOverlay.stop) - 1;
		for(var i = start; i <= stop; i++) {
			
			/* addressbook start */
			var card;
			
			try {
				
				var objPattern = new RegExp("(?:(.*) <(.*)>|(.*))", "g");
				var arrMatches = objPattern.exec(to[i]);
				arrMatches = (arrMatches[2] || arrMatches[3]);
				
				var addressbooks = Components.classes["@mozilla.org/abmanager;1"].getService(Components.interfaces.nsIAbManager).directories;
				while(addressbooks.hasMoreElements()) {
					
					var addressbook = addressbooks.getNext();
					if(addressbook instanceof Components.interfaces.nsIAbMDBDirectory) {
						
						addressbook.QueryInterface(Components.interfaces.nsIAbDirectory);
						
						card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches, false);
						if(card) { break; }
						
					}
					
				}
				
			} catch(e) {
				
				mailmergeOverlay.dump("Mail Merge: Addressbook" + "\n" + e);
				alert(e);
				return;
				
			}
			/* addressbook end */
			
			/* cc start */
			var cc = gMsgCompose.compFields.cc;
			cc = cc.replace(new RegExp('"', 'g'), '');
			cc = mailmergeOverlay.addressbook(cc, card);
			/* cc end */
			
			/* bcc start */
			var bcc = gMsgCompose.compFields.bcc;
			bcc = bcc.replace(new RegExp('"', 'g'), '');
			bcc = mailmergeOverlay.addressbook(bcc, card);
			/* bcc end */
			
			/* subject start */
			var subject = gMsgCompose.compFields.subject;
			subject = mailmergeOverlay.addressbook(subject, card);
			/* subject end */
			
			/* attachments start */
			var attachments = mailmergeOverlay.attachments;
			attachments = mailmergeOverlay.addressbook(attachments, card);
			/* attachments end */
			
			/* body start */
			var body = mailmergeOverlay.addressbook(editor, card);
			/* body end */
			
			if(to[i] == "" || to[i].indexOf("@") == -1) { continue; }
			
			mailmergeOverlay.dump("Mail Merge: To" + "\n" + to[i]);
			mailmergeOverlay.dump("Mail Merge: Cc" + "\n" + cc);
			mailmergeOverlay.dump("Mail Merge: Bcc" + "\n" + bcc);
			mailmergeOverlay.dump("Mail Merge: Subject" + "\n" + subject);
			mailmergeOverlay.dump("Mail Merge: Body" + "\n" + body);
			mailmergeOverlay.dump("Mail Merge: Attachments" + "\n" + attachments);
			
			mailmergeOverlay.compose(to[i], cc, bcc, subject, body, attachments);
			
		}
		/* compose end */
		
		GetCurrentEditor().rootElement.innerHTML = editor;
		window.setTimeout(function() { mailmergeOverlay.close(); }, 1000);
		
	},
	
	personalmail: function() {
		
		SaveAsTemplate();
		
		/* file start */
		var file = "";
		
		try {
			
			var localFile = Components.classes["@mozilla.org/file/local;1"].createInstance(Components.interfaces.nsILocalFile);
			localFile.initWithPath(mailmergeOverlay.filename);
			
			var fileInputStream = Components.classes["@mozilla.org/network/file-input-stream;1"].createInstance(Components.interfaces.nsIFileInputStream);
			fileInputStream.init(localFile, -1, 0, 0);
			
			var converterInputStream = Components.classes["@mozilla.org/intl/converter-input-stream;1"].createInstance(Components.interfaces.nsIConverterInputStream);
			converterInputStream.init(fileInputStream, mailmergeOverlay.characterset, 0, 0);
			
			var string = {};
			while(converterInputStream.readString(1024, string) != 0) {
				file += string.value;
			}
			
			mailmergeOverlay.dump("Mail Merge: File" + "\n" + file);
			
			converterInputStream.close();
			fileInputStream.close();
			
		} catch(e) {
			
			mailmergeOverlay.dump("Mail Merge: File" + "\n" + e);
			alert(e);
			return;
			
		}
		/* file end */
		
		/* editor start */
		var editor = GetCurrentEditor().rootElement.innerHTML;
		editor = editor.replace(new RegExp('  ', 'g'), '');
		editor = editor.replace(new RegExp('\n', 'g'), ' ');
		editor = editor.replace(new RegExp('%7B', 'g'), '{');
		editor = editor.replace(new RegExp('%7C', 'g'), '|');
		editor = editor.replace(new RegExp('%7D', 'g'), '}');
		mailmergeOverlay.dump("Mail Merge: Editor" + "\n" + editor);
		/* editor end */
		
		/* compose start */
		var file = mailmergeOverlay.file(file, mailmergeOverlay.fielddelimiter, mailmergeOverlay.textdelimiter);
		var start = (mailmergeOverlay.start == "") ? 1 : parseInt(mailmergeOverlay.start);
		var stop = (mailmergeOverlay.stop == "") ? file.length - 1 : parseInt(mailmergeOverlay.stop);
		for(var i = start; i <= stop; i++) {
			
			if(file[0].length != file[i].length) { continue; }
			
			/* to start */
			var to = gMsgCompose.compFields.to;
			to = to.replace(new RegExp('"', 'g'), '');
			to = mailmergeOverlay.csv(to, file[0], file[i]);
			/* to end */
			
			/* cc start */
			var cc = gMsgCompose.compFields.cc;
			cc = cc.replace(new RegExp('"', 'g'), '');
			cc = mailmergeOverlay.csv(cc, file[0], file[i]);
			/* cc end */
			
			/* bcc start */
			var bcc = gMsgCompose.compFields.bcc;
			bcc = bcc.replace(new RegExp('"', 'g'), '');
			bcc = mailmergeOverlay.csv(bcc, file[0], file[i]);
			/* bcc end */
			
			/* subject start */
			var subject = gMsgCompose.compFields.subject;
			subject = mailmergeOverlay.csv(subject, file[0], file[i]);
			/* subject end */
			
			/* attachments start */
			var attachments = mailmergeOverlay.attachments;
			attachments = mailmergeOverlay.csv(attachments, file[0], file[i]);
			/* attachments end */
			
			/* body start */
			var body = mailmergeOverlay.csv(editor, file[0], file[i]);
			/* body end */
			
			if(to == "" || to.indexOf("@") == -1) { continue; }
			
			mailmergeOverlay.dump("Mail Merge: To" + "\n" + to);
			mailmergeOverlay.dump("Mail Merge: Cc" + "\n" + cc);
			mailmergeOverlay.dump("Mail Merge: Bcc" + "\n" + bcc);
			mailmergeOverlay.dump("Mail Merge: Subject" + "\n" + subject);
			mailmergeOverlay.dump("Mail Merge: Body" + "\n" + body);
			mailmergeOverlay.dump("Mail Merge: Attachments" + "\n" + attachments);
			
			mailmergeOverlay.compose(to, cc, bcc, subject, body, attachments);
			
		}
		/* compose end */
		
		GetCurrentEditor().rootElement.innerHTML = editor;
		window.setTimeout(function() { mailmergeOverlay.close(); }, 1000);
		
	},
	
	compose: function(to, cc, bcc, subject, body, attachments) {
		
		var compose = Components.classes["@mozilla.org/messengercompose/compose;1"].createInstance(Components.interfaces.nsIMsgCompose);
		var composeParams = Components.classes["@mozilla.org/messengercompose/composeparams;1"].createInstance(Components.interfaces.nsIMsgComposeParams);
		var compFields = Components.classes["@mozilla.org/messengercompose/composefields;1"].createInstance(Components.interfaces.nsIMsgCompFields);
		
		compFields.to = to;
		compFields.cc = cc;
		compFields.bcc = bcc;
		compFields.subject = subject;
		compFields.body = null;
		
		compFields.from = gMsgCompose.compFields.from;
		compFields.replyTo = gMsgCompose.compFields.replyTo;
		compFields.organization = gMsgCompose.compFields.organization;
		
		compFields.attachVCard = gMsgCompose.compFields.attachVCard;
		compFields.DSN = gMsgCompose.compFields.DSN;
		compFields.returnReceipt = gMsgCompose.compFields.returnReceipt;
		
		compFields.characterSet = gMsgCompose.compFields.characterSet;
		compFields.priority = gMsgCompose.compFields.priority;
		compFields.securityInfo = gMsgCompose.compFields.securityInfo;
		
		compFields.otherRandomHeaders = gMsgCompose.compFields.otherRandomHeaders;
		
		/* attachments start */
		var bucket = document.getElementById("attachmentBucket");
		for(var i = 0; i < bucket.itemCount; i++) {
			
			compFields.addAttachment(bucket.getItemAtIndex(i).attachment);
			
		}
		
		var attachments = attachments.split(",");
		for(var i = 0; i < attachments.length; i++) {
			
			if(attachments[i] == "" || attachments[i] == "file://" || attachments[i] == "ftp://" || attachments[i] == "http://" || attachments[i] == "https://") { continue; }
			if(attachments[i].indexOf("file://") == -1 && attachments[i].indexOf("ftp://") == -1 && attachments[i].indexOf("http://") == -1 && attachments[i].indexOf("https://") == -1) { attachments[i] = "file://" + attachments[i]; }
			
			var attachment = Components.classes["@mozilla.org/messengercompose/attachment;1"].createInstance(Components.interfaces.nsIMsgAttachment);
			attachment.url = attachments[i];
			
			compFields.addAttachment(attachment);
			
		}
		/* attachments end */
		
		/* delivermode start */
		switch(mailmergeOverlay.delivermode) {
			
			case "SaveAsDraft":
				
				/* Components.interfaces.nsIMsgCompDeliverMode.SaveAsDraft */
				var delivermode = Components.interfaces.nsIMsgCompDeliverMode.SaveAsDraft;
				break;
				
			case "Later":
				
				/* Components.interfaces.nsIMsgCompDeliverMode.Later */
				var delivermode = Components.interfaces.nsIMsgCompDeliverMode.Later;
				break;
				
			case "Now":
				
				/* Components.interfaces.nsIMsgCompDeliverMode.Now */
				var delivermode = Components.interfaces.nsIMsgCompDeliverMode.Now;
				break;
				
			default: ;
			
		}
		/* delivermode end */
		
		/* format start */
		switch(mailmergeOverlay.format) {
			
			case "Both":
				
				/* Components.interfaces.nsIMsgCompSendFormat.Both */
				compFields.forcePlainText = false;
				compFields.useMultipartAlternative = true;
				break;
				
			case "HTML":
				
				/* Components.interfaces.nsIMsgCompSendFormat.HTML */
				compFields.forcePlainText = false;
				compFields.useMultipartAlternative = false;
				break;
				
			case "PlainText":
				
				/* Components.interfaces.nsIMsgCompSendFormat.PlainText */
				compFields.forcePlainText = true;
				compFields.useMultipartAlternative = false;
				break;
				
			default: ;
			
		}
		/* format end */
		
		/* identity start */
		composeParams.identity = getCurrentIdentity();
		/* identity end */
		
		composeParams.composeFields = compFields;
		
		try {
			
			/* Thunderbird 3.3 / SeaMonkey 2.1 */
			compose.initialize(composeParams);
			
			compose.initEditor(gMsgCompose.editor, window.content);
			compose.editor.rootElement.innerHTML = body;
			
			compose.SendMsg(delivermode, getCurrentIdentity(), getCurrentAccountKey(), null, null);
			
		} catch(e) {
			
			/* Thunderbird 3.1 / Thunderbird 3.0 / SeaMonkey 2.0 */
			compose.Initialize(null, composeParams);
			
			compose.initEditor(gMsgCompose.editor, window.content);
			compose.editor.rootElement.innerHTML = body;
			
			compose.SendMsg(delivermode, getCurrentIdentity(), getCurrentAccountKey(), null, null);
			
		}
		
	},
	
	addressbook: function(string, card) {
		
		if(!card) { return string; }
		
		//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}])", "g");
		//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
		var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
		
		var arrMatches = objPattern.exec(string);
		if(!arrMatches) { return string; }
		
		if(arrMatches[1]) {
			string = string.replace(arrMatches[0], card.getProperty(arrMatches[1], ""));
			return mailmergeOverlay.addressbook(string, card);
		}
		
		if(arrMatches[2] && arrMatches[3] == card.getProperty(arrMatches[2], "")) {
			string = string.replace(arrMatches[0], arrMatches[4]);
			return mailmergeOverlay.addressbook(string, card);
		}
		
		if(arrMatches[2] && arrMatches[3] != card.getProperty(arrMatches[2], "")) {
			string = string.replace(arrMatches[0], "");
			return mailmergeOverlay.addressbook(string, card);
		}
		
		if(arrMatches[5] && arrMatches[6] == card.getProperty(arrMatches[5], "")) {
			string = string.replace(arrMatches[0], arrMatches[7]);
			return mailmergeOverlay.addressbook(string, card);
		}
		
		if(arrMatches[5] && arrMatches[6] != card.getProperty(arrMatches[5], "")) {
			string = string.replace(arrMatches[0], arrMatches[8]);
			return mailmergeOverlay.addressbook(string, card);
		}
		
		string = string.replace(arrMatches[0], "");
		return mailmergeOverlay.addressbook(string, card);
		
	},
	
	csv: function(string, first, current) {
		
		if(!first || !current) { return string; }
		
		//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}])", "g");
		//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
		var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
		
		var arrMatches = objPattern.exec(string);
		if(!arrMatches) { return string; }
		
		for(var i = 0; i < first.length; i++) {
			
			if(first[i] == "") { continue; }
			
			if(arrMatches[1] && arrMatches[1] == first[i]) {
				string = string.replace(arrMatches[0], current[i]);
				return mailmergeOverlay.csv(string, first, current);
			}
			
			if(arrMatches[2] && arrMatches[2] == first[i] && arrMatches[3] == current[i]) {
				string = string.replace(arrMatches[0], arrMatches[4]);
				return mailmergeOverlay.csv(string, first, current);
			}
			
			if(arrMatches[2] && arrMatches[2] == first[i] && arrMatches[3] != current[i]) {
				string = string.replace(arrMatches[0], "");
				return mailmergeOverlay.csv(string, first, current);
			}
			
			if(arrMatches[5] && arrMatches[5] == first[i] && arrMatches[6] == current[i]) {
				string = string.replace(arrMatches[0], arrMatches[7]);
				return mailmergeOverlay.csv(string, first, current);
			}
			
			if(arrMatches[5] && arrMatches[5] == first[i] && arrMatches[6] != current[i]) {
				string = string.replace(arrMatches[0], arrMatches[8]);
				return mailmergeOverlay.csv(string, first, current);
			}
			
		}
		
		string = string.replace(arrMatches[0], "");
		return mailmergeOverlay.csv(string, first, current);
		
	},
	
	file: function(string, fielddelimiter, textdelimiter) {
		
		/*
			Thanks to Ben Nadel
			http://www.bennadel.com/
		*/
		
		/*
			/(^|,|\r\n|\r|\n)(?:["]([^"]*(?:["]["][^"]*)*)["]|([^,"\r\n]*))/g
			/(^|,|\r\n|\r|\n)(?:[']([^']*(?:[']['][^']*)*)[']|([^,'\r\n]*))/g
			
			/(^|;|\r\n|\r|\n)(?:["]([^"]*(?:["]["][^"]*)*)["]|([^;"\r\n]*))/g
			/(^|;|\r\n|\r|\n)(?:[']([^']*(?:[']['][^']*)*)[']|([^;'\r\n]*))/g
			
			/(^|:|\r\n|\r|\n)(?:["]([^"]*(?:["]["][^"]*)*)["]|([^:"\r\n]*))/g
			/(^|:|\r\n|\r|\n)(?:[']([^']*(?:[']['][^']*)*)[']|([^:'\r\n]*))/g
		*/
		
		var objPattern = new RegExp("(^|" + fielddelimiter + "|\r\n|\r|\n)(?:[" + textdelimiter + "]([^" + textdelimiter + "]*(?:[" + textdelimiter + "][" + textdelimiter + "][^" + textdelimiter + "]*)*)[" + textdelimiter + "]|([^" + fielddelimiter + textdelimiter + "\r\n]*))", "g");
		
		var arrData = [[]], arrMatches = [];
		while(arrMatches = objPattern.exec(string)) {
			
			var strMatchedValue = "";
			
			if(arrMatches[1].length && arrMatches[1] != fielddelimiter) {
				arrData.push([]);
			}
			
			if(arrMatches[2]) {
				strMatchedValue = arrMatches[2].replace(new RegExp(textdelimiter + textdelimiter, "g"), textdelimiter);
			}
			
			if(arrMatches[3]) {
				strMatchedValue = arrMatches[3];
			}
			
			arrData[arrData.length - 1].push(strMatchedValue);
			
		}
		
		return arrData;
		
	},
	
	prefs: function() {
		
		var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
		
		mailmergeOverlay.action = prefs.getCharPref("action");
		mailmergeOverlay.delivermode = prefs.getCharPref("delivermode");
		mailmergeOverlay.format = prefs.getCharPref("format");
		mailmergeOverlay.attachments = prefs.getCharPref("attachments");
		mailmergeOverlay.filename = prefs.getCharPref("filename");
		mailmergeOverlay.characterset = prefs.getCharPref("characterset");
		mailmergeOverlay.fielddelimiter = prefs.getCharPref("fielddelimiter");
		mailmergeOverlay.textdelimiter = prefs.getCharPref("textdelimiter");
		mailmergeOverlay.start = prefs.getCharPref("start");
		mailmergeOverlay.stop = prefs.getCharPref("stop");
		mailmergeOverlay.debug = prefs.getBoolPref("debug");
		
	},
	
	close: function() {
		
		if(gSendOrSaveOperationInProgress) { window.setTimeout(function() { mailmergeOverlay.close(); }, 1000); return; }
		window.close();
		
	},
	
	dump: function(string) {
		
		if(!mailmergeOverlay.debug) { return; }
		Components.classes["@mozilla.org/consoleservice;1"].getService(Components.interfaces.nsIConsoleService).logStringMessage(string);
		
	}
	
}
