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
		window.openDialog("chrome://mailmerge/content/dialog.xul", "_blank", "chrome,dialog,modal,centerscreen", params)
		if( params.accept ) {
			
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
			
			mailmergeOverlay.close();
			return;
			
		}
		/* dialog end */
		
	},
	
	massmail: function() {
		
		SaveAsTemplate();
		mailmergeOverlay.dump("Mail Merge: Mass Mail");
		
		/* editor start */
		var editor = GetCurrentEditor().rootElement.innerHTML;
		editor = editor.replace(new RegExp('\n', 'g'), ' ');
		editor = editor.replace(new RegExp('%7B', 'g'), '{');
		editor = editor.replace(new RegExp('%7C', 'g'), '|');
		editor = editor.replace(new RegExp('%7D', 'g'), '}');
		mailmergeOverlay.dump("Mail Merge: Editor" + "\n" + editor);
		/* editor end */
		
		/* to start */
		var to = gMsgCompose.compFields.to;
		to = to.replace(new RegExp('"', 'g'), '');
		/* to end */
		
		/* compose start */
		var to = to.split(",");
		for(var i = 0; i < to.length; i++) {
			
			//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}])", "g");
			//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
			var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
			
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
						
						if(!card) { continue; }
						
						if(arrMatches[1]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[1], ""));
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] == card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[4]);
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] != card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] == card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[7]);
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] != card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[8]);
							break;
						}
						
					}
					
					if(arrMatches2[3]) {
						
						var addressbook = addressbooks.getNext().QueryInterface(Components.interfaces.nsIAbDirectory);
						var card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches2[3], false);
						
						if(!card) { continue; }
						
						if(arrMatches[1]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[1], ""));
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] == card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[4]);
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] != card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] == card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[7]);
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] != card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[8]);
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
						
						if(!card) { continue; }
						
						if(arrMatches[1]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[1], ""));
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] == card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[4]);
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] != card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] == card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[7]);
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] != card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[8]);
							break;
						}
						
					}
					
					if(arrMatches2[3]) {
						
						var addressbook = addressbooks.getNext().QueryInterface(Components.interfaces.nsIAbDirectory);
						var card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches2[3], false);
						
						if(!card) { continue; }
						
						if(arrMatches[1]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[1], ""));
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] == card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[4]);
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] != card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] == card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[7]);
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] != card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[8]);
							break;
						}
						
					}
					
				}
				
			}
			GetCurrentEditor().rootElement.innerHTML = tmp;
			/* replace body end */
			
			/* attachments start */
			var attachments = mailmergeOverlay.attachments;
			/* attachments end */
			
			/* replace attachments start */
			var tmp = attachments;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(attachments)) {
				
				var addressbooks = Components.classes["@mozilla.org/abmanager;1"].getService(Components.interfaces.nsIAbManager).directories;
				while(addressbooks.hasMoreElements()) {
					
					var objPattern2 = new RegExp("(?:(.*) <(.*)>|(.*))", "g");
					var arrMatches2 = objPattern2.exec(to[i]);
					
					if(arrMatches2[2]) {
						
						var addressbook = addressbooks.getNext().QueryInterface(Components.interfaces.nsIAbDirectory);
						var card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches2[2], false);
						
						if(!card) { continue; }
						
						if(arrMatches[1]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[1], ""));
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] == card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[4]);
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] != card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] == card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[7]);
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] != card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[8]);
							break;
						}
						
					}
					
					if(arrMatches2[3]) {
						
						var addressbook = addressbooks.getNext().QueryInterface(Components.interfaces.nsIAbDirectory);
						var card = addressbook.getCardFromProperty("PrimaryEmail", arrMatches2[3], false);
						
						if(!card) { continue; }
						
						if(arrMatches[1]) {
							tmp = tmp.replace(arrMatches[0], card.getProperty(arrMatches[1], ""));
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] == card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[4]);
							break;
						}
						
						if(arrMatches[2] && arrMatches[3] != card.getProperty(arrMatches[2], "")) {
							tmp = tmp.replace(arrMatches[0], "");
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] == card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[7]);
							break;
						}
						
						if(arrMatches[5] && arrMatches[6] != card.getProperty(arrMatches[5], "")) {
							tmp = tmp.replace(arrMatches[0], arrMatches[8]);
							break;
						}
						
					}
					
				}
				
			}
			attachments = tmp;
			/* replace attachments end */
			
			/* body start */
			var body;
			if(mailmergeOverlay.format == "HTML") {
				body = GetCurrentEditor().outputToString("text/html", 2);
			}
			if(mailmergeOverlay.format == "PlainText") {
				body = GetCurrentEditor().outputToString("text/plain", 2);
			}
			/* body end */
			
			/* delivermode start */
			var delivermode;
			if(mailmergeOverlay.delivermode == "SaveAsDraft") {
				delivermode = nsIMsgCompDeliverMode.SaveAsDraft;
			}
			if(mailmergeOverlay.delivermode == "Later") {
				delivermode = nsIMsgCompDeliverMode.Later;
			}
			if(mailmergeOverlay.delivermode == "Now") {
				delivermode = nsIMsgCompDeliverMode.Now;
			}
			/* delivermode end */
			
			/* format start */
			var format;
			if(mailmergeOverlay.format == "HTML") {
				format = Components.interfaces.nsIMsgCompFormat.HTML;
			}
			if(mailmergeOverlay.format == "PlainText") {
				format = Components.interfaces.nsIMsgCompFormat.PlainText;
			}
			/* format end */
			
			if(to[i] == "") { continue; }
			
			mailmergeOverlay.dump("Mail Merge: To" + "\n" + to[i]);
			mailmergeOverlay.dump("Mail Merge: Subject" + "\n" + subject);
			mailmergeOverlay.dump("Mail Merge: Body" + "\n" + body);
			
			mailmergeOverlay.compose(to[i], "", "", subject, body, attachments, delivermode, format);
			
		}
		/* compose end */
		
	},
	
	personalmail: function() {
		
		SaveAsTemplate();
		mailmergeOverlay.dump("Mail Merge: Personal Mail");
		
		/* file start */
		try {
			
			var file = Components.classes["@mozilla.org/file/local;1"].createInstance(Components.interfaces.nsILocalFile);
			file.initWithPath(mailmergeOverlay.filename);
			
			var inputStream = Components.classes["@mozilla.org/network/file-input-stream;1"].createInstance(Components.interfaces.nsIFileInputStream);
			inputStream.init(file, -1, 0, 0);
			
			var converterStream = Components.classes["@mozilla.org/intl/converter-input-stream;1"].createInstance(Components.interfaces.nsIConverterInputStream);
			converterStream.init(inputStream, mailmergeOverlay.characterset, 0, 0);
			
			var data = "", string = {};
			while(converterStream.readString(1024, string) != 0) {
				data += string.value;
			}
			
			mailmergeOverlay.dump("Mail Merge: File" + "\n" + data);
			
			converterStream.close();
			inputStream.close();
			
		} catch(e) {
			
			mailmergeOverlay.dump("Mail Merge: File" + "\n" + e);
			alert(e);
			return;
			
		}
		/* file end */
		
		/* editor start */
		var editor = GetCurrentEditor().rootElement.innerHTML;
		editor = editor.replace(new RegExp('\n', 'g'), ' ');
		editor = editor.replace(new RegExp('%7B', 'g'), '{');
		editor = editor.replace(new RegExp('%7C', 'g'), '|');
		editor = editor.replace(new RegExp('%7D', 'g'), '}');
		mailmergeOverlay.dump("Mail Merge: Editor" + "\n" + editor);
		/* editor end */
		
		/* compose start */
		var data = mailmergeOverlay.csv(data, mailmergeOverlay.fielddelimiter, mailmergeOverlay.textdelimiter);
		var start = (mailmergeOverlay.start == "") ? 1 : parseInt(mailmergeOverlay.start);
		var stop = (mailmergeOverlay.stop == "") ? data.length - 1 : parseInt(mailmergeOverlay.stop);
		for(var row = start; row <= stop; row++) {
			
			if(data[0].length != data[row].length) { continue; }
			
			//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}])", "g");
			//var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
			var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
			
			/* to start */
			var to = gMsgCompose.compFields.to;
			to = to.replace(new RegExp('"', 'g'), '');
			/* to end */
			
			/* replace to start */
			var tmp = to;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(to)) {
				
				for(var i = 0; i < data[0].length; i++) {
					
					if(data[0][i] == "") { continue; }
					
					if(arrMatches[1] && arrMatches[1] == data[0][i]) {
						tmp = tmp.replace(arrMatches[0], data[row][i]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[4]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[7]);
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[8]);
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
				
				for(var i = 0; i < data[0].length; i++) {
					
					if(data[0][i] == "") { continue; }
					
					if(arrMatches[1] && arrMatches[1] == data[0][i]) {
						tmp = tmp.replace(arrMatches[0], data[row][i]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[4]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[7]);
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[8]);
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
				
				for(var i = 0; i < data[0].length; i++) {
					
					if(data[0][i] == "") { continue; }
					
					if(arrMatches[1] && arrMatches[1] == data[0][i]) {
						tmp = tmp.replace(arrMatches[0], data[row][i]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[4]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[7]);
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[8]);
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
				
				for(var i = 0; i < data[0].length; i++) {
					
					if(data[0][i] == "") { continue; }
					
					if(arrMatches[1] && arrMatches[1] == data[0][i]) {
						tmp = tmp.replace(arrMatches[0], data[row][i]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[4]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[7]);
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[8]);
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
				
				for(var i = 0; i < data[0].length; i++) {
					
					if(data[0][i] == "") { continue; }
					
					if(arrMatches[1] && arrMatches[1] == data[0][i]) {
						tmp = tmp.replace(arrMatches[0], data[row][i]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[4]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[7]);
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[8]);
						break;
					}
					
				}
				
			}
			GetCurrentEditor().rootElement.innerHTML = tmp;
			/* replace body end */
			
			/* attachments start */
			var attachments = mailmergeOverlay.attachments;
			/* attachments end */
			
			/* replace attachments start */
			var tmp = attachments;
			var arrData = [[]], arrMatches = [];
			while(arrMatches = objPattern.exec(attachments)) {
				
				for(var i = 0; i < data[0].length; i++) {
					
					if(data[0][i] == "") { continue; }
					
					if(arrMatches[1] && arrMatches[1] == data[0][i]) {
						tmp = tmp.replace(arrMatches[0], data[row][i]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[4]);
						break;
					}
					
					if(arrMatches[2] && arrMatches[2] == data[0][i] && arrMatches[3] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], "");
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] == data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[7]);
						break;
					}
					
					if(arrMatches[5] && arrMatches[5] == data[0][i] && arrMatches[6] != data[row][i]) {
						tmp = tmp.replace(arrMatches[0], arrMatches[8]);
						break;
					}
					
				}
				
			}
			attachments = tmp;
			/* replace attachments end */
			
			/* body start */
			var body;
			if(mailmergeOverlay.format == "HTML") {
				body = GetCurrentEditor().outputToString("text/html", 2);
			}
			if(mailmergeOverlay.format == "PlainText") {
				body = GetCurrentEditor().outputToString("text/plain", 2);
			}
			/* body end */
			
			/* delivermode start */
			var delivermode;
			if(mailmergeOverlay.delivermode == "SaveAsDraft") {
				delivermode = nsIMsgCompDeliverMode.SaveAsDraft;
			}
			if(mailmergeOverlay.delivermode == "Later") {
				delivermode = nsIMsgCompDeliverMode.Later;
			}
			if(mailmergeOverlay.delivermode == "Now") {
				delivermode = nsIMsgCompDeliverMode.Now;
			}
			/* delivermode end */
			
			/* format start */
			var format;
			if(mailmergeOverlay.format == "HTML") {
				format = Components.interfaces.nsIMsgCompFormat.HTML;
			}
			if(mailmergeOverlay.format == "PlainText") {
				format = Components.interfaces.nsIMsgCompFormat.PlainText;
			}
			/* format end */
			
			if(to == "") { continue; }
			
			mailmergeOverlay.dump("Mail Merge: To" + "\n" + to);
			mailmergeOverlay.dump("Mail Merge: Cc" + "\n" + cc);
			mailmergeOverlay.dump("Mail Merge: Bcc" + "\n" + bcc);
			mailmergeOverlay.dump("Mail Merge: Subject" + "\n" + subject);
			mailmergeOverlay.dump("Mail Merge: Body" + "\n" + body);
			
			mailmergeOverlay.compose(to, cc, bcc, subject, body, attachments, delivermode, format);
			
		}
		/* compose end */
		
	},
	
	compose: function(to, cc, bcc, subject, body, attachments, delivermode, format) {
		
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
			
			if(attachments[i] == "") { continue; }
			
			var attachment = Components.classes["@mozilla.org/messengercompose/attachment;1"].createInstance(Components.interfaces.nsIMsgAttachment);
			attachment.url = attachments[i];
			
			compFields.addAttachment(attachment);
			
		}
		/* attachments end */
		
		composeParams.composeFields = compFields;
		composeParams.format = format;
		
		compose.Initialize(null, composeParams);
		compose.SendMsg(delivermode, getCurrentIdentity(), getCurrentAccountKey(), null, null);
		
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
		
		if(gSendOrSaveOperationInProgress) { setTimeout("mailmergeOverlay.close()", 1000); return; }
		window.close();
		
	},
	
	dump: function(string) {
		
		if(!mailmergeOverlay.debug) { return; }
		Components.classes["@mozilla.org/consoleservice;1"].getService(Components.interfaces.nsIConsoleService).logStringMessage(string);
		
	}
	
}
