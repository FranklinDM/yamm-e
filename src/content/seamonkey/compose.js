var gMsgCompose;

var gProgressListener = {
	
	onStateChange: function(aWebProgress, aRequest, aStateFlags, aStatus) {
		
		//mailmergeCompose.dump("gProgressListener: onStateChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aStateFlags + "\n" + aStatus);
		
		//if(aStateFlags == Components.interfaces.nsIWebProgressListener.STATE_START) { /* mailmergeCompose.dump("STATE_START"); */ mailmergeCompose.connection = true; }
		//if(aStateFlags == Components.interfaces.nsIWebProgressListener.STATE_STOP) { /* mailmergeCompose.dump("STATE_STOP"); */ mailmergeCompose.connection = false; }
		
	},
	
	onProgressChange: function(aWebProgress, aRequest, aCurSelfProgress, aMaxSelfProgress, aCurTotalProgress, aMaxTotalProgress) {
		
		//mailmergeCompose.dump("gProgressListener: onProgressChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aCurSelfProgress + "\n" + aMaxSelfProgress + "\n" + aCurTotalProgress + "\n" + aMaxTotalProgress);
		
	},
	
	onLocationChange: function(aWebProgress, aRequest, aLocation) {
		
		//mailmergeCompose.dump("gProgressListener: onLocationChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aLocation);
		
	},
	
	onStatusChange: function(aWebProgress, aRequest, aStatus, aMessage) {
		
		//mailmergeCompose.dump("gProgressListener: onStatusChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aStatus + "\n" + aMessage);
		
		document.getElementById("mailmerge-status").value = aMessage;
		
		var string = document.getElementById("mailmerge-stringbundle").getString("12539");
		if(string == aMessage) {
			
			/* mailmergeCompose.dump("NS_MSG_START_COPY_MESSAGE_COMPLETE"); */
			mailmergeCompose.connection = false;
			
		}
		
	},
	
	onSecurityChange: function(aWebProgress, aRequest, aState) {
		
		//mailmergeCompose.dump("gProgressListener: onSecurityChange" + "\n" + aWebProgress + "\n" + aRequest + "\n" + aState);
		
	}
	
}

var mailmergeCompose = {
	
	source: null,
	delivermode: null,
	format: null,
	attachments: null,
	file: null,
	characterset: null,
	fielddelimiter: null,
	textdelimiter: null,
	start: null,
	stop: null,
	pause: null,
	debug: null,
	
	to: null,
	object: null,
	index: null,
	
	connection: null,
	
	init: function() {
		
		mailmergeCompose.prefs();
		
		/* gMsgCompose start */
		gMsgCompose = window.opener.gMsgCompose;
		gMsgCompose.checkAndPopulateRecipients(true, false, {});
		/* gMsgCompose end */
		
		/* dialog start */
		var dialog = "";
		dialog += "source: " + mailmergeCompose.source + "\n";
		dialog += "delivermode: " + mailmergeCompose.delivermode + "\n";
		dialog += "format: " + mailmergeCompose.format + "\n";
		dialog += "attachments: " + mailmergeCompose.attachments + "\n";
		dialog += "file: " + mailmergeCompose.file + "\n";
		dialog += "characterset: " + mailmergeCompose.characterset + "\n";
		dialog += "fielddelimiter: " + mailmergeCompose.fielddelimiter + "\n";
		dialog += "textdelimiter: " + mailmergeCompose.textdelimiter + "\n";
		dialog += "start: " + mailmergeCompose.start + "\n";
		dialog += "stop: " + mailmergeCompose.stop + "\n";
		dialog += "pause: " + mailmergeCompose.pause + "\n";
		mailmergeCompose.dump("Mail Merge: Dialog" + "\n" + dialog);
		/* dialog end */
		
		/* debug start */
		mailmergeCompose.dump("Mail Merge: To" + "\n" + gMsgCompose.compFields.to);
		mailmergeCompose.dump("Mail Merge: Cc" + "\n" + gMsgCompose.compFields.cc);
		mailmergeCompose.dump("Mail Merge: Bcc" + "\n" + gMsgCompose.compFields.bcc);
		mailmergeCompose.dump("Mail Merge: Subject" + "\n" + gMsgCompose.compFields.subject);
		mailmergeCompose.dump("Mail Merge: Body" + "\n" + gMsgCompose.editor.outputToString("text/html", 4));
		/* debug end */
		
		if(mailmergeCompose.source == "AddressBook") {
			mailmergeCompose.addressbook();
		}
		if(mailmergeCompose.source == "CSV") {
			mailmergeCompose.csv();
		}
		
		/* start start */
		mailmergeCompose.start = (mailmergeCompose.start == "") ? 1 : parseInt(mailmergeCompose.start);
		if(mailmergeCompose.start < 1) { mailmergeCompose.start = 1; }
		/* start end */
		
		/* stop start */
		mailmergeCompose.stop = (mailmergeCompose.stop == "") ? mailmergeCompose.to.length - 1 : parseInt(mailmergeCompose.stop);
		if(mailmergeCompose.stop > mailmergeCompose.to.length - 1) { mailmergeCompose.stop = mailmergeCompose.to.length - 1; }
		/* stop end */
		
		/* index start */
		mailmergeCompose.index = mailmergeCompose.start - 1;
		mailmergeCompose.update();
		/* index end */
		
		/* time start */
		var time = new Date();
		mailmergeCompose.time(time, time);
		/* time end */
		
		window.setInterval(function() { mailmergeCompose.time(time, new Date()); }, 1000);
		window.setTimeout(function() { mailmergeCompose.compose(); }, 50);
		
	},
	
	time: function(start, stop) {
		
		var time = Math.round((stop - start) / 1000);
		
		var hours = Math.floor(time / 3600);
		if(hours < 10) { hours = "0" + hours; }
		
		var minutes = Math.floor(time % 3600 / 60);
		if(minutes < 10) { minutes = "0" + minutes; }
		
		var seconds = Math.floor(time % 3600 % 60);
		if(seconds < 10) { seconds = "0" + seconds; }
		
		document.getElementById("mailmerge-time").value = hours + ":" + minutes + ":" + seconds;
		
	},
	
	update: function() {
		
		var current = mailmergeCompose.index - mailmergeCompose.start + 1;
		var total = mailmergeCompose.stop - mailmergeCompose.start + 1;
		
		document.getElementById("mailmerge-current").value = current;
		document.getElementById("mailmerge-total").value = total;
		
		document.getElementById("mailmerge-progressmeter").value = Math.round(current / total * 1000);
		document.getElementById("mailmerge-progress").value = Math.round(current / total * 100) + " %";
		
	},
	
	addressbook: function() {
		
		mailmergeCompose.to = [""];
		mailmergeCompose.object = [""];
		
		/* to start */
		var to = gMsgCompose.compFields.to;
		to = to.replace(new RegExp('"', 'g'), '');
		to = to.split(",");
		/* to end */
		
		/* array start */
		for(var i = 0; i < to.length; i++) {
			
			if(to[i] == "" || to[i].indexOf("@") == -1) { continue; }
			
			/* addressbook start */
			try {
				
				var card;
				
				var objPattern = new RegExp("(?:(.*) <(.*)>|(.*))", "g");
				var arrMatches = objPattern.exec(to[i]);
				arrMatches = (arrMatches[2] || arrMatches[3]);
				
				var addressbooks = Components.classes["@mozilla.org/abmanager;1"].getService(Components.interfaces.nsIAbManager).directories;
				while(addressbooks.hasMoreElements()) {
					
					var addressbook = addressbooks.getNext();
					if(addressbook instanceof Components.interfaces.nsIAbMDBDirectory) {
						
						addressbook.QueryInterface(Components.interfaces.nsIAbDirectory);
						
						card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches, null);
						if(card) { break; }
						
					}
					
				}
				
			} catch(e) {
				
				alert("Mail Merge: Error" + "\n" + e.message);
				mailmergeCompose.dump("Mail Merge: Error" + "\n" + e);
				window.close();
				return;
				
			}
			/* addressbook end */
			
			mailmergeCompose.to.push(to[i]);
			mailmergeCompose.object.push(card);
			
		}
		/* array end */
		
	},
	
	csv: function() {
		
		mailmergeCompose.to = [""];
		mailmergeCompose.object = [""];
		
		/* file start */
		try {
			
			var file = "";
			
			var localFile = Components.classes["@mozilla.org/file/local;1"].createInstance(Components.interfaces.nsILocalFile);
			localFile.initWithPath(mailmergeCompose.file);
			
			var fileInputStream = Components.classes["@mozilla.org/network/file-input-stream;1"].createInstance(Components.interfaces.nsIFileInputStream);
			fileInputStream.init(localFile, -1, 0, 0);
			
			var converterInputStream = Components.classes["@mozilla.org/intl/converter-input-stream;1"].createInstance(Components.interfaces.nsIConverterInputStream);
			converterInputStream.init(fileInputStream, mailmergeCompose.characterset, 0, 0);
			
			var string = {};
			while(converterInputStream.readString(4096, string) != 0) {
				file += string.value;
			}
			
			converterInputStream.close();
			
		} catch(e) {
			
			alert("Mail Merge: Error" + "\n" + e.message);
			mailmergeCompose.dump("Mail Merge: Error" + "\n" + e);
			window.close();
			return;
			
		}
		/* file end */
		
		mailmergeCompose.dump("Mail Merge: File" + "\n" + file);
		file = mailmergeCompose.array(file, mailmergeCompose.fielddelimiter, mailmergeCompose.textdelimiter);
		
		/* array start */
		for(var row = 1; row < file.length; row++) {
			
			if(file[0].length != file[row].length) { continue; }
			
			/* object start */
			var object = {};
			for(var column = 0; column < file[0].length; column++) {
				
				if(file[0][column] == "") { continue; }
				object[file[0][column]] = file[row][column];
				
			}
			/* object end */
			
			/* to start */
			var to = gMsgCompose.compFields.to;
			to = to.replace(new RegExp('"', 'g'), '');
			to = mailmergeCompose.substitute(to, object);
			/* to end */
			
			if(to == "" || to.indexOf("@") == -1) { continue; }
			
			mailmergeCompose.to.push(to);
			mailmergeCompose.object.push(object);
			
		}
		/* array end */
		
	},
	
	compose: function() {
		
		if(mailmergeCompose.connection) { window.setTimeout(function() { mailmergeCompose.compose(); }, 50); return; }
		
		/* update start */
		document.getElementById("mailmerge-status").value = "";
		/* update end */
		
		/* index start */
		mailmergeCompose.index++;
		if(mailmergeCompose.index > mailmergeCompose.stop) { window.setTimeout(function() { window.close(); }, 1000); return; }
		/* index end */
		
		/* object start */
		var object = mailmergeCompose.object[mailmergeCompose.index];
		/* object end */
		
		/* to start */
		var to = mailmergeCompose.to[mailmergeCompose.index];
		/* to end */
		
		/* cc start */
		var cc = gMsgCompose.compFields.cc;
		cc = cc.replace(new RegExp('"', 'g'), '');
		cc = mailmergeCompose.substitute(cc, object);
		/* cc end */
		
		/* bcc start */
		var bcc = gMsgCompose.compFields.bcc;
		bcc = bcc.replace(new RegExp('"', 'g'), '');
		bcc = mailmergeCompose.substitute(bcc, object);
		/* bcc end */
		
		/* subject start */
		var subject = gMsgCompose.compFields.subject;
		subject = mailmergeCompose.substitute(subject, object);
		/* subject end */
		
		/* body start */
		var body = gMsgCompose.editor.outputToString("text/html", 4);
		body = body.replace(new RegExp('  ', 'g'), '');
		body = body.replace(new RegExp('\n', 'g'), ' ');
		body = body.replace(new RegExp('%7B', 'g'), '{');
		body = body.replace(new RegExp('%7C', 'g'), '|');
		body = body.replace(new RegExp('%7D', 'g'), '}');
		body = body.replace(new RegExp('<body style="[^"]*">', 'g'), '<body>');
		body = mailmergeCompose.substitute(body, object);
		/* body end */
		
		/* attachments start */
		var attachments = mailmergeCompose.attachments;
		attachments = mailmergeCompose.substitute(attachments, object);
		/* attachments end */
		
		/* pause start */
		var pause = mailmergeCompose.pause;
		pause = mailmergeCompose.substitute(pause, object);
		pause = (pause == "") ? 50 : parseInt(pause * 1000);
		/* pause end */
		
		/* debug start */
		//mailmergeCompose.dump("Mail Merge: To" + "\n" + to);
		//mailmergeCompose.dump("Mail Merge: Cc" + "\n" + cc);
		//mailmergeCompose.dump("Mail Merge: Bcc" + "\n" + bcc);
		//mailmergeCompose.dump("Mail Merge: Subject" + "\n" + subject);
		//mailmergeCompose.dump("Mail Merge: Body" + "\n" + body);
		//mailmergeCompose.dump("Mail Merge: Attachments" + "\n" + attachments);
		//mailmergeCompose.dump("Mail Merge: Pause" + "\n" + pause);
		/* debug end */
		
		window.setTimeout(function() { mailmergeCompose.send(to, cc, bcc, subject, body, attachments); }, pause);
		
	},
	
	send: function(to, cc, bcc, subject, body, attachments) {
		
		/* update start */
		mailmergeCompose.update();
		/* update end */
		
		var compose = Components.classes["@mozilla.org/messengercompose/compose;1"].createInstance(Components.interfaces.nsIMsgCompose);
		var composeParams = Components.classes["@mozilla.org/messengercompose/composeparams;1"].createInstance(Components.interfaces.nsIMsgComposeParams);
		var compFields = Components.classes["@mozilla.org/messengercompose/composefields;1"].createInstance(Components.interfaces.nsIMsgCompFields);
		
		/* progress start */
		var progress = Components.classes["@mozilla.org/messenger/progress;1"].createInstance(Components.interfaces.nsIMsgProgress);
		progress.registerListener(gProgressListener);
		/* progress end */
		
		/* editor start */
		var editor = gMsgCompose.editor.outputToString("text/html", 4);
		/* editor end */
		
		/* composeParams start */
		composeParams.type = Components.interfaces.nsIMsgCompType.New;
		composeParams.format = Components.interfaces.nsIMsgCompFormat.HTML;
		composeParams.identity = window.opener.getCurrentIdentity();
		composeParams.composeFields = compFields;
		/* composeParams end */
		
		/* compose start */
		if("initialize" in compose) {
			
			/* Thunderbird 3.3 / SeaMonkey 2.1 */
			compose.initialize(composeParams);
			compose.initEditor(gMsgCompose.editor, window.opener.content);
			
		}
		if("Initialize" in compose) {
			
			/* Thunderbird 3.1 / Thunderbird 3.0 / SeaMonkey 2.0 */
			compose.Initialize(null, composeParams);
			compose.initEditor(gMsgCompose.editor, window.opener.content);
			
		}
		/* compose end */
		
		/* compFields start */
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
		/* compFields end */
		
		/* attachments start */
		var bucket = window.opener.document.getElementById("attachmentBucket");
		for(var i = 0; i < bucket.itemCount; i++) {
			
			try {
				
				compFields.addAttachment(bucket.getItemAtIndex(i).attachment);
				
			} catch(e) {
				
				alert("Mail Merge: Error" + "\n" + e.message);
				mailmergeCompose.dump("Mail Merge: Error" + "\n" + e);
				window.close();
				return;
				
			}
			
		}
		/* attachments end */
		
		/* attachments start */
		var attachments = attachments.split(",");
		for(var i = 0; i < attachments.length; i++) {
			
			try {
				
				/* compatibility start */
				attachments[i] = attachments[i].replace(new RegExp('^\\s*', 'g'), '');
				attachments[i] = attachments[i].replace(new RegExp('^file\:\/\/', 'g'), '');
				/* compatibility end */
				
				if(attachments[i] == "") { continue; }
				
				var localFile = Components.classes["@mozilla.org/file/local;1"].createInstance(Components.interfaces.nsILocalFile);
				localFile.initWithPath(attachments[i]);
				
				if(!localFile.exists() || !localFile.isFile()) { continue; }
				
				var attachment = Components.classes["@mozilla.org/messengercompose/attachment;1"].createInstance(Components.interfaces.nsIMsgAttachment);
				attachment.url = "file://" + attachments[i];
				
				compFields.addAttachment(attachment);
				
			} catch(e) {
				
				alert("Mail Merge: Error" + "\n" + e.message);
				mailmergeCompose.dump("Mail Merge: Error" + "\n" + e);
				window.close();
				return;
				
			}
			
		}
		/* attachments end */
		
		/* delivermode start */
		switch(mailmergeCompose.delivermode) {
			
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
		switch(mailmergeCompose.format) {
			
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
		
		/* editor start */
		compose.editor.QueryInterface(Components.interfaces.nsIHTMLEditor);
		compose.editor.documentCharacterSet = gMsgCompose.compFields.characterSet;
		compose.editor.rebuildDocumentFromSource("");
		compose.editor.rebuildDocumentFromSource(body);
		/* editor end */
		
		try {
			
			mailmergeCompose.connection = true;
			compose.SendMsg(delivermode, window.opener.getCurrentIdentity(), window.opener.getCurrentAccountKey(), null, progress);
			
		} catch(e) {
			
			alert("Mail Merge: Error" + "\n" + e.message);
			mailmergeCompose.dump("Mail Merge: Error" + "\n" + e);
			window.close();
			return;
			
		}
		
		/* editor start */
		gMsgCompose.editor.QueryInterface(Components.interfaces.nsIHTMLEditor);
		gMsgCompose.editor.documentCharacterSet = gMsgCompose.compFields.characterSet;
		gMsgCompose.editor.rebuildDocumentFromSource("");
		gMsgCompose.editor.rebuildDocumentFromSource(editor);
		/* editor end */
		
		window.setTimeout(function() { mailmergeCompose.compose(); }, 50);
		
	},
	
	substitute: function(string, object) {
		
		//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}])", "g");
		//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
		//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
		//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
		var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^{}]*)[}][}])", "g");
		
		var arrMatches = objPattern.exec(string);
		if(!arrMatches) { return string; }
		
		if(mailmergeCompose.source == "AddressBook" && object) {
			
			var card = object;
			
			if(arrMatches[1]) {
				
				/* {{name}} */
				string = string.replace(arrMatches[0], card.getProperty(arrMatches[1], ""));
				return mailmergeCompose.substitute(string, card);
				
			}
			
			if(arrMatches[2]) {
				
				/* {{name|if|then}} */
				string = (card.getProperty(arrMatches[2], "") == arrMatches[3]) ? string.replace(arrMatches[0], arrMatches[4]) : string.replace(arrMatches[0], "");
				return mailmergeCompose.substitute(string, card);
				
			}
			
			if(arrMatches[5]) {
				
				/* {{name|if|then|else}} */
				string = (card.getProperty(arrMatches[5], "") == arrMatches[6]) ? string.replace(arrMatches[0], arrMatches[7]) : string.replace(arrMatches[0], arrMatches[8]);
				return mailmergeCompose.substitute(string, card);
				
			}
			
			if(arrMatches[9]) {
				
				if(arrMatches[10] == "*") {
					
					/* {{name|*|if|then|else}} */
					string = (card.getProperty(arrMatches[9], "").match(arrMatches[11])) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, card);
					
				}
				
				if(arrMatches[10] == "^") {
					
					/* {{name|^|if|then|else}} */
					string = (card.getProperty(arrMatches[9], "").match("^" + arrMatches[11])) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, card);
					
				}
				
				if(arrMatches[10] == "$") {
					
					/* {{name|$|if|then|else}} */
					string = (card.getProperty(arrMatches[9], "").match(arrMatches[11] + "$")) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, card);
					
				}
				
			}
			
			if(arrMatches[9]) {
				
				if(arrMatches[10] == "==") {
					
					/* {{name|==|if|then|else}} */
					string = (parseFloat(card.getProperty(arrMatches[9], "").replace(",",".")) == parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, card);
					
				}
				
				if(arrMatches[10] == ">" || arrMatches[10] == "&gt;") {
					
					/* {{name|>|if|then|else}} */
					string = (parseFloat(card.getProperty(arrMatches[9], "").replace(",",".")) > parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, card);
					
				}
				
				if(arrMatches[10] == ">=" || arrMatches[10] == "&gt;=") {
					
					/* {{name|>=|if|then|else}} */
					string = (parseFloat(card.getProperty(arrMatches[9], "").replace(",",".")) >= parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, card);
					
				}
				
				if(arrMatches[10] == "<" || arrMatches[10] == "&lt;") {
					
					/* {{name|<|if|then|else}} */
					string = (parseFloat(card.getProperty(arrMatches[9], "").replace(",",".")) < parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, card);
					
				}
				
				if(arrMatches[10] == "<=" || arrMatches[10] == "&lt;=") {
					
					/* {{name|<=|if|then|else}} */
					string = (parseFloat(card.getProperty(arrMatches[9], "").replace(",",".")) <= parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, card);
					
				}
				
			}
			
		}
		
		if(mailmergeCompose.source == "CSV" && object) {
			
			var file = object;
			
			if(arrMatches[1]) {
				
				/* {{name}} */
				string = string.replace(arrMatches[0], file[arrMatches[1]]);
				return mailmergeCompose.substitute(string, file);
				
			}
			
			if(arrMatches[2]) {
				
				/* {{name|if|then}} */
				string = (file[arrMatches[2]] == arrMatches[3]) ? string.replace(arrMatches[0], arrMatches[4]) : string.replace(arrMatches[0], "");
				return mailmergeCompose.substitute(string, file);
				
			}
			
			if(arrMatches[5]) {
				
				/* {{name|if|then|else}} */
				string = (file[arrMatches[5]] == arrMatches[6]) ? string.replace(arrMatches[0], arrMatches[7]) : string.replace(arrMatches[0], arrMatches[8]);
				return mailmergeCompose.substitute(string, file);
				
			}
			
			if(arrMatches[9]) {
				
				if(arrMatches[10] == "*") {
					
					/* {{name|*|if|then|else}} */
					string = (file[arrMatches[9]].match(arrMatches[11])) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, file);
					
				}
				
				if(arrMatches[10] == "^") {
					
					/* {{name|^|if|then|else}} */
					string = (file[arrMatches[9]].match("^" + arrMatches[11])) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, file);
					
				}
				
				if(arrMatches[10] == "$") {
					
					/* {{name|$|if|then|else}} */
					string = (file[arrMatches[9]].match(arrMatches[11] + "$")) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, file);
					
				}
				
			}
			
			if(arrMatches[9]) {
				
				if(arrMatches[10] == "==") {
					
					/* {{name|==|if|then|else}} */
					string = (parseFloat(file[arrMatches[9]].replace(",",".")) == parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, file);
					
				}
				
				if(arrMatches[10] == ">" || arrMatches[10] == "&gt;") {
					
					/* {{name|>|if|then|else}} */
					string = (parseFloat(file[arrMatches[9]].replace(",",".")) > parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, file);
					
				}
				
				if(arrMatches[10] == ">=" || arrMatches[10] == "&gt;=") {
					
					/* {{name|>=|if|then|else}} */
					string = (parseFloat(file[arrMatches[9]].replace(",",".")) >= parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, file);
					
				}
				
				if(arrMatches[10] == "<" || arrMatches[10] == "&lt;") {
					
					/* {{name|<|if|then|else}} */
					string = (parseFloat(file[arrMatches[9]].replace(",",".")) < parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, file);
					
				}
				
				if(arrMatches[10] == "<=" || arrMatches[10] == "&lt;=") {
					
					/* {{name|<=|if|then|else}} */
					string = (parseFloat(file[arrMatches[9]].replace(",",".")) <= parseFloat(arrMatches[11].replace(",","."))) ? string.replace(arrMatches[0], arrMatches[12]) : string.replace(arrMatches[0], arrMatches[13]);
					return mailmergeCompose.substitute(string, file);
					
				}
				
			}
			
		}
		
		string = string.replace(arrMatches[0], "");
		return mailmergeCompose.substitute(string, object);
		
	},
	
	array: function(string, fielddelimiter, textdelimiter) {
		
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
		
		if(!string) { return [[]]; }
		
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
		
		mailmergeCompose.source = prefs.getCharPref("source");
		mailmergeCompose.delivermode = prefs.getCharPref("delivermode");
		mailmergeCompose.format = prefs.getCharPref("format");
		mailmergeCompose.attachments = prefs.getCharPref("attachments");
		mailmergeCompose.file = prefs.getCharPref("file");
		mailmergeCompose.characterset = prefs.getCharPref("characterset");
		mailmergeCompose.fielddelimiter = prefs.getCharPref("fielddelimiter");
		mailmergeCompose.textdelimiter = prefs.getCharPref("textdelimiter");
		mailmergeCompose.start = prefs.getCharPref("start");
		mailmergeCompose.stop = prefs.getCharPref("stop");
		mailmergeCompose.pause = prefs.getCharPref("pause");
		mailmergeCompose.debug = prefs.getBoolPref("debug");
		
	},
	
	dump: function(string) {
		
		if(!mailmergeCompose.debug) { return; }
		Components.classes["@mozilla.org/consoleservice;1"].getService(Components.interfaces.nsIConsoleService).logStringMessage(string);
		
	}
	
}
