var mailmergeCompose = {

	init: function() {
	},
	
	massMail: function() {
		
		var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
		if(!prefs.getBoolPref("enable")) { return; }
		
		mailmergeCompose.dump("Mail Merge: Mass Mail");
		SaveAsDraft();
		
		if(!gMsgCompose || !gMsgCompose.compFields || !gMsgCompose.compFields.to) { return; }
		
		/* editor start */
		var editor = GetCurrentEditor().rootElement.innerHTML;
		editor = editor.replace(new RegExp('\n', 'g'), ' ');
		mailmergeCompose.dump("Mail Merge: Editor" + "\n" + editor);
		/* editor end */
		
		/* to start */
		var to = gMsgCompose.compFields.to;
		to = to.replace(new RegExp('"', 'g'), '');
		/* to end */
		
		/* compose start */
		var to = to.split(",");
		for(var i = 0; i < to.length; i++) {
			
			if(to[i] == "") { continue; }
			
			//var objPattern = new RegExp("([{][{]([^{}]*)[}][}])", "g");
			var objPattern = new RegExp("(?:[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[}][}])", "g");
			
			/* subject start */
			var subject = gMsgCompose.compFields.subject;
			/* subject end */
			
			/* replace subject start */
			var tmp = subject;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(subject)) {
				
				var addressbooks = Components.classes["@mozilla.org/abmanager;1"].getService(Components.interfaces.nsIAbManager).directories;
				while(addressbooks.hasMoreElements()) {
					
					var objPattern2 = new RegExp("(?:(.*) <(.*)>|(.*))", "g");
					var arrMatches2 = objPattern2.exec(to[i]);
					
					if(arrMatches2[2]) {
						
						var addressbook = addressbooks.getNext().QueryInterface(Components.interfaces.nsIAbDirectory);
						var card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches2[2], false);
						
						if(card && arrMatches[1] && arrMatches[2] == card.getProperty(arrMatches[1], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[3]);
							break;
						}
						
						if(card && arrMatches[1] && arrMatches[2] != card.getProperty(arrMatches[1], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(card && arrMatches[4]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[4], ""));
							break;
						}
						
					}
					
					if(arrMatches2[3]) {
						
						var addressbook = addressbooks.getNext().QueryInterface(Components.interfaces.nsIAbDirectory);
						var card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches2[3], false);
						
						if(card && arrMatches[1] && arrMatches[2] == card.getProperty(arrMatches[1], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[3]);
							break;
						}
						
						if(card && arrMatches[1] && arrMatches[2] != card.getProperty(arrMatches[1], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(card && arrMatches[4]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[4], ""));
							break;
						}
						
					}
					
				}
				
			}
			subject = tmp;
			/* replace subject end */
			
			/* replace body start */
			var tmp = editor;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(editor)) {
				
				var addressbooks = Components.classes["@mozilla.org/abmanager;1"].getService(Components.interfaces.nsIAbManager).directories;
				while(addressbooks.hasMoreElements()) {
					
					var objPattern2 = new RegExp("(?:(.*) <(.*)>|(.*))", "g");
					var arrMatches2 = objPattern2.exec(to[i]);
					
					if(arrMatches2[2]) {
						
						var addressbook = addressbooks.getNext().QueryInterface(Components.interfaces.nsIAbDirectory);
						var card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches2[2], false);
						
						if(card && arrMatches[1] && arrMatches[2] == card.getProperty(arrMatches[1], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[3]);
							break;
						}
						
						if(card && arrMatches[1] && arrMatches[2] != card.getProperty(arrMatches[1], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(card && arrMatches[4]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[4], ""));
							break;
						}
						
					}
					
					if(arrMatches2[3]) {
						
						var addressbook = addressbooks.getNext().QueryInterface(Components.interfaces.nsIAbDirectory);
						var card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches2[3], false);
						
						if(card && arrMatches[1] && arrMatches[2] == card.getProperty(arrMatches[1], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[3]);
							break;
						}
						
						if(card && arrMatches[1] && arrMatches[2] != card.getProperty(arrMatches[1], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(card && arrMatches[4]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[4], ""));
							break;
						}
						
					}
					
				}
				
			}
			GetCurrentEditor().rootElement.innerHTML = tmp;
			/* replace body end */
			
			/* body, format start */
			var body, format;
			var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
			if(prefs.getCharPref("format") == "text/html") {
				body = GetCurrentEditor().outputToString("text/html", 2);
				format = Components.interfaces.nsIMsgCompFormat.HTML;
			}
			if(prefs.getCharPref("format") == "text/plain") {
				body = GetCurrentEditor().outputToString("text/plain", 2);
				format = Components.interfaces.nsIMsgCompFormat.PlainText;
			}
			/* body, format end */
			
			if(to[i] == "") { continue; }
			
			mailmergeCompose.dump("Mail Merge: To" + "\n" + to[i]);
			mailmergeCompose.dump("Mail Merge: Subject" + "\n" + subject);
			mailmergeCompose.dump("Mail Merge: Body" + "\n" + body);
			
			mailmergeCompose.compose(to[i], "", "", subject, body, format);
			
		}
		/* compose end */
		
		GetCurrentEditor().rootElement.innerHTML = editor;
		mailmergeCompose.close();
		
	},
	
	personalMail: function() {
		
		var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
		if(!prefs.getBoolPref("enable")) { return; }
		
		mailmergeCompose.dump("Mail Merge: Personal Mail");
		SaveAsDraft();
		
		if(!gMsgCompose || !gMsgCompose.compFields || !gMsgCompose.compFields.to) { return; }
		
		/* dialog start */
		var params = { filename: null, characterset: null, fielddelimiter: null, textdelimiter: null, start: null, stop: null };
		window.openDialog("chrome://mailmerge/content/file.xul", "_blank", "chrome,dialog,modal,centerscreen", params);
		
		if(params.filename == null || params.characterset == null || params.fielddelimiter == null || params.textdelimiter == null || params.start == null || params.stop == null) { return; }
		
		mailmergeCompose.dump("Mail Merge: Dialog" + "\n" + params.filename + "\n" + params.characterset + "\n" + params.fielddelimiter + "\n" + params.textdelimiter + "\n" + params.start + "\n" + params.stop);
		/* dialog end */
		
		/* file start */
		try {
			
			var file = Components.classes["@mozilla.org/file/local;1"].createInstance(Components.interfaces.nsILocalFile);
			file.initWithPath(params.filename);
			
			var inputStream = Components.classes["@mozilla.org/network/file-input-stream;1"].createInstance(Components.interfaces.nsIFileInputStream);
			inputStream.init(file, -1, 0, 0);
			
			var converterStream = Components.classes["@mozilla.org/intl/converter-input-stream;1"].createInstance(Components.interfaces.nsIConverterInputStream);
			converterStream.init(inputStream, params.characterset, 0, 0);
			
			var data = "", string = {};
			while(converterStream.readString(1024, string) != 0) {
				data += string.value;
			}
			
			mailmergeCompose.dump("Mail Merge: File" + "\n" + data);
			
			converterStream.close();
			inputStream.close();
			
		} catch(e) {
			
			mailmergeCompose.dump("Mail Merge: File" + "\n" + e);
			alert(e);
			return;
			
		}
		/* file end */
		
		/* editor start */
		var editor = GetCurrentEditor().rootElement.innerHTML;
		editor = editor.replace(new RegExp('\n', 'g'), ' ');
		mailmergeCompose.dump("Mail Merge: Editor" + "\n" + editor);
		/* editor end */
		
		/* compose start */
		var data = mailmergeCompose.csv(data, params.fielddelimiter, params.textdelimiter);
		var start = (params.start == "") ? 1 : parseInt(params.start);
		var stop = (params.stop == "") ? data.length - 1 : parseInt(params.stop);
		for(var row = start; row <= stop; row++) {
			
			if(data[0].length != data[row].length) { continue; }
			
			//var objPattern = new RegExp("([{][{]([^{}]*)[}][}])", "g");
			var objPattern = new RegExp("(?:[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[}][}])", "g");
			
			/* to start */
			var to = gMsgCompose.compFields.to;
			to = to.replace(new RegExp('"', 'g'), '');
			/* to end */
			
			/* replace to start */
			var tmp = to;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(to)) {
				
				for(var j = 0; j < data[0].length; j++) {
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] == data[row][j]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[3]);
						break;
					}
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] != data[row][j]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[4] && arrMatches[4] == data[0][j]) {
						tmp = tmp.replace(arrMatches[0], data[row][j]);
						break;
					}
					
				}
				
			}
			to = tmp;
			/* replace to end */
			
			/* cc start */
			var cc = gMsgCompose.compFields.cc;
			cc = cc.replace(new RegExp('"', 'g'), '');
			/* cc end */
			
			/* replace cc start */
			var tmp = cc;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(cc)) {
				
				for(var j = 0; j < data[0].length; j++) {
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] == data[row][j]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[3]);
						break;
					}
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] != data[row][j]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[4] && arrMatches[4] == data[0][j]) {
						tmp = tmp.replace(arrMatches[0], data[row][j]);
						break;
					}
					
				}
				
			}
			cc = tmp;
			/* replace cc end */
			
			/* bcc start */
			var bcc = gMsgCompose.compFields.bcc;
			bcc = bcc.replace(new RegExp('"', 'g'), '');
			/* bcc end */
			
			/* replace bcc start */
			var tmp = bcc;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(bcc)) {
				
				for(var j = 0; j < data[0].length; j++) {
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] == data[row][j]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[3]);
						break;
					}
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] != data[row][j]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[4] && arrMatches[4] == data[0][j]) {
						tmp = tmp.replace(arrMatches[0], data[row][j]);
						break;
					}
					
				}
				
			}
			bcc = tmp;
			/* replace bcc end */
			
			/* subject start */
			var subject = gMsgCompose.compFields.subject;
			/* subject end */
			
			/* replace subject start */
			var tmp = subject;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(subject)) {
				
				for(var j = 0; j < data[0].length; j++) {
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] == data[row][j]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[3]);
						break;
					}
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] != data[row][j]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[4] && arrMatches[4] == data[0][j]) {
						tmp = tmp.replace(arrMatches[0], data[row][j]);
						break;
					}
					
				}
				
			}
			subject = tmp;
			/* replace subject end */
			
			/* replace body start */
			var tmp = editor;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(editor)) {
				
				for(var j = 0; j < data[0].length; j++) {
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] == data[row][j]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[3]);
						break;
					}
					
					if(arrMatches[1] && arrMatches[1] == data[0][j] && arrMatches[2] != data[row][j]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[4] && arrMatches[4] == data[0][j]) {
						tmp = tmp.replace(arrMatches[0], data[row][j]);
						break;
					}
					
				}
				
			}
			GetCurrentEditor().rootElement.innerHTML = tmp;
			/* replace body end */
			
			/* body, format start */
			var body, format;
			var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
			if(prefs.getCharPref("format") == "text/html") {
				body = GetCurrentEditor().outputToString("text/html", 2);
				format = Components.interfaces.nsIMsgCompFormat.HTML;
			}
			if(prefs.getCharPref("format") == "text/plain") {
				body = GetCurrentEditor().outputToString("text/plain", 2);
				format = Components.interfaces.nsIMsgCompFormat.PlainText;
			}
			/* body, format end */
			
			if(to == "") { continue; }
			
			mailmergeCompose.dump("Mail Merge: To" + "\n" + to);
			mailmergeCompose.dump("Mail Merge: Cc" + "\n" + cc);
			mailmergeCompose.dump("Mail Merge: Bcc" + "\n" + bcc);
			mailmergeCompose.dump("Mail Merge: Subject" + "\n" + subject);
			mailmergeCompose.dump("Mail Merge: Body" + "\n" + body);
			
			mailmergeCompose.compose(to, cc, bcc, subject, body, format);
			
		}
		/* compose end */
		
		GetCurrentEditor().rootElement.innerHTML = editor;
		mailmergeCompose.close();
		
	},
	
	compose: function(to, cc, bcc, subject, body, format) {
		
		var compose = Components.classes["@mozilla.org/messengercompose/compose;1"].createInstance(Components.interfaces.nsIMsgCompose);
		var composeParams = Components.classes["@mozilla.org/messengercompose/composeparams;1"].createInstance(Components.interfaces.nsIMsgComposeParams);
		var compFields = Components.classes["@mozilla.org/messengercompose/composefields;1"].createInstance(Components.interfaces.nsIMsgCompFields);
		
		compFields.to = to;
		compFields.cc = cc;
		compFields.bcc = bcc;
		compFields.subject = subject;
		compFields.body = body;
		
		compFields.from = gMsgCompose.compFields.from;
		compFields.replyTo = gMsgCompose.compFields.replyTo;
		compFields.organization = gMsgCompose.compFields.organization;
		
		compFields.attachVCard = gMsgCompose.compFields.attachVCard;
		compFields.returnReceipt = gMsgCompose.compFields.returnReceipt;
		
		compFields.characterSet = gMsgCompose.compFields.characterSet;
		compFields.priority = gMsgCompose.compFields.priority;
		
		compFields.otherRandomHeaders = gMsgCompose.compFields.otherRandomHeaders;
		compFields.securityInfo = gMsgCompose.compFields.securityInfo;
		
		Attachments2CompFields(compFields);
		
		composeParams.composeFields = compFields;
		composeParams.format = format;
		
		compose.Initialize(null, composeParams);
		compose.SendMsg(nsIMsgCompDeliverMode.Later, getCurrentIdentity(), getCurrentAccountKey(), null, null);
		
	},
	
	csv: function(data, fielddelimiter, textdelimiter) {
		
		/*
			Thanks to Ben Nadel
			http://www.bennadel.com/
		*/
		
		/*
			/(^|,|\r\n|\r|\n)(?:["]([^"]*(?:""[^"]*)*)["]|([^,"\r\n]*))/g
			/(^|,|\r\n|\r|\n)(?:[']([^']*(?:''[^']*)*)[']|([^,'\r\n]*))/g
		*/
		
		var objPattern = new RegExp("(^|" + fielddelimiter + "|\\r\\n|\\r|\\n)(?:[" + textdelimiter + "]([^" + textdelimiter + "]*(?:" + textdelimiter + textdelimiter + "[^" + textdelimiter + "]*)*)[" + textdelimiter + "]|([^" + fielddelimiter + textdelimiter + "\\r\\n]*))", "g");
		
		var arrData = [[]], arrMatches = [];
		while(arrMatches = objPattern.exec(data)) {
			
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
	
	close: function() {
		
		if(gSendOrSaveOperationInProgress) { setTimeout("mailmergeCompose.close()", 1000); return; }
		window.close();
		
	},
	
	dump: function(string) {
		var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
		if(!prefs.getBoolPref("debug")) { return; }
		
		Components.classes["@mozilla.org/consoleservice;1"].getService(Components.interfaces.nsIConsoleService).logStringMessage(string);
	}
}
