"use strict";

var EXPORTED_SYMBOLS = ["parseCsv"];

function parseCsv(string, fielddelimiter, textdelimiter) {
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

  /* compatibility start */
  if (string == "") {
    return [[]];
  }
  /* compatibility end */

  var objPattern = new RegExp(
    "(\r\n|\r|\n|" +
      fielddelimiter +
      "|^)(?:[" +
      textdelimiter +
      "]([^" +
      textdelimiter +
      "]*(?:[" +
      textdelimiter +
      "][" +
      textdelimiter +
      "][^" +
      textdelimiter +
      "]*)*)[" +
      textdelimiter +
      "]|([^" +
      fielddelimiter +
      textdelimiter +
      "\r\n]*))",
    "g",
  );

  var arrData = [],
    arrMatches = [];
  while ((arrMatches = objPattern.exec(string))) {
    var strMatchedValue = "";

    if (arrMatches[1] == fielddelimiter && arrMatches.index == 0) {
      arrData.push([]);
      arrData[arrData.length - 1].push(strMatchedValue);
    }

    if (arrMatches[1] != fielddelimiter) {
      arrData.push([]);
    }

    if (arrMatches[2]) {
      strMatchedValue = arrMatches[2].replace(
        new RegExp(textdelimiter + textdelimiter, "g"),
        textdelimiter,
      );
    }

    if (arrMatches[3]) {
      strMatchedValue = arrMatches[3];
    }

    arrData[arrData.length - 1].push(strMatchedValue);
  }

  /* compatibility start */
  for (var row = 0; row < arrData[0].length; row++) {
    arrData[0][row] = arrData[0][row].replace(new RegExp("[{]", "g"), "");
    arrData[0][row] = arrData[0][row].replace(new RegExp("[|]", "g"), "");
    arrData[0][row] = arrData[0][row].replace(new RegExp("[}]", "g"), "");
  }
  /* compatibility end */

  return arrData;
}
