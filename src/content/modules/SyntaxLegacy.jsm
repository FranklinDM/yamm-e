"use strict";

var EXPORTED_SYMBOLS = ["substituteLegacy"];

function substituteLegacy(string, object, source, context) {
  //var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}])", "g");
  //var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
  //var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
  //var objPattern = new RegExp("(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}])", "g");
  var objPattern = new RegExp(
    "(?:[{][{]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[|]([^|{}]*)[}][}]|[{][{]([^{}]*)[}][}])",
    "g",
  );

  var arrMatches = objPattern.exec(string);
  if (!arrMatches) {
    return string;
  }

  /* workaround start */
  for (var i = 1; i < arrMatches.length; i++) {
    if (!arrMatches[i]) {
      continue;
    }
    arrMatches[i] = arrMatches[i].replace(new RegExp("\n(  )*", "g"), " ");
  }
  /* workaround end */

  if (source == "Cardbook" && object) {
    var card = object;

    if (arrMatches[1]) {
      /* {{name}} */
      string = string.replace(
        arrMatches[0],
        context.split(card, arrMatches[1]),
      );
      return substituteLegacy(string, card, source, context);
    }

    if (arrMatches[2]) {
      /* {{name|if|then}} */
      string =
        context.split(card, arrMatches[2]) == arrMatches[3]
          ? string.replace(arrMatches[0], arrMatches[4])
          : string.replace(arrMatches[0], "");
      return substituteLegacy(string, card, source, context);
    }

    if (arrMatches[5]) {
      /* {{name|if|then|else}} */
      string =
        context.split(card, arrMatches[5]) == arrMatches[6]
          ? string.replace(arrMatches[0], arrMatches[7])
          : string.replace(arrMatches[0], arrMatches[8]);
      return substituteLegacy(string, card, source, context);
    }

    if (arrMatches[9]) {
      if (arrMatches[10] == "*") {
        /* {{name|*|if|then|else}} */
        string = context.split(card, arrMatches[9]).match(arrMatches[11])
          ? string.replace(arrMatches[0], arrMatches[12])
          : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == "^") {
        /* {{name|^|if|then|else}} */
        string = mailmerge
          .split(card, arrMatches[9])
          .match("^" + arrMatches[11])
          ? string.replace(arrMatches[0], arrMatches[12])
          : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == "$") {
        /* {{name|$|if|then|else}} */
        string = mailmerge
          .split(card, arrMatches[9])
          .match(arrMatches[11] + "$")
          ? string.replace(arrMatches[0], arrMatches[12])
          : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }
    }

    if (arrMatches[9]) {
      if (arrMatches[10] == "==") {
        /* {{name|==|if|then|else}} */
        string =
          parseFloat(context.split(card, arrMatches[9]).replace(",", ".")) ==
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == ">" || arrMatches[10] == "&gt;") {
        /* {{name|>|if|then|else}} */
        string =
          parseFloat(context.split(card, arrMatches[9]).replace(",", ".")) >
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == ">=" || arrMatches[10] == "&gt;=") {
        /* {{name|>=|if|then|else}} */
        string =
          parseFloat(context.split(card, arrMatches[9]).replace(",", ".")) >=
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == "<" || arrMatches[10] == "&lt;") {
        /* {{name|<|if|then|else}} */
        string =
          parseFloat(context.split(card, arrMatches[9]).replace(",", ".")) <
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == "<=" || arrMatches[10] == "&lt;=") {
        /* {{name|<=|if|then|else}} */
        string =
          parseFloat(context.split(card, arrMatches[9]).replace(",", ".")) <=
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }
    }
  }

  if (source == "AddressBook" && object) {
    var card = object;

    if (arrMatches[1]) {
      /* {{name}} */
      string = string.replace(
        arrMatches[0],
        card.getProperty(arrMatches[1], ""),
      );
      return substituteLegacy(string, card, source, context);
    }

    if (arrMatches[2]) {
      /* {{name|if|then}} */
      string =
        card.getProperty(arrMatches[2], "") == arrMatches[3]
          ? string.replace(arrMatches[0], arrMatches[4])
          : string.replace(arrMatches[0], "");
      return substituteLegacy(string, card, source, context);
    }

    if (arrMatches[5]) {
      /* {{name|if|then|else}} */
      string =
        card.getProperty(arrMatches[5], "") == arrMatches[6]
          ? string.replace(arrMatches[0], arrMatches[7])
          : string.replace(arrMatches[0], arrMatches[8]);
      return substituteLegacy(string, card, source, context);
    }

    if (arrMatches[9]) {
      if (arrMatches[10] == "*") {
        /* {{name|*|if|then|else}} */
        string = card.getProperty(arrMatches[9], "").match(arrMatches[11])
          ? string.replace(arrMatches[0], arrMatches[12])
          : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == "^") {
        /* {{name|^|if|then|else}} */
        string = card.getProperty(arrMatches[9], "").match("^" + arrMatches[11])
          ? string.replace(arrMatches[0], arrMatches[12])
          : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == "$") {
        /* {{name|$|if|then|else}} */
        string = card.getProperty(arrMatches[9], "").match(arrMatches[11] + "$")
          ? string.replace(arrMatches[0], arrMatches[12])
          : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }
    }

    if (arrMatches[9]) {
      if (arrMatches[10] == "==") {
        /* {{name|==|if|then|else}} */
        string =
          parseFloat(card.getProperty(arrMatches[9], "").replace(",", ".")) ==
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == ">" || arrMatches[10] == "&gt;") {
        /* {{name|>|if|then|else}} */
        string =
          parseFloat(card.getProperty(arrMatches[9], "").replace(",", ".")) >
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == ">=" || arrMatches[10] == "&gt;=") {
        /* {{name|>=|if|then|else}} */
        string =
          parseFloat(card.getProperty(arrMatches[9], "").replace(",", ".")) >=
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == "<" || arrMatches[10] == "&lt;") {
        /* {{name|<|if|then|else}} */
        string =
          parseFloat(card.getProperty(arrMatches[9], "").replace(",", ".")) <
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }

      if (arrMatches[10] == "<=" || arrMatches[10] == "&lt;=") {
        /* {{name|<=|if|then|else}} */
        string =
          parseFloat(card.getProperty(arrMatches[9], "").replace(",", ".")) <=
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, card, source, context);
      }
    }
  }

  if (source == "CSV" && object) {
    var file = object;

    if (arrMatches[1]) {
      /* {{name}} */
      string = string.replace(arrMatches[0], file[arrMatches[1]] || "");
      return substituteLegacy(string, file, source, context);
    }

    if (arrMatches[2]) {
      /* {{name|if|then}} */
      string =
        (file[arrMatches[2]] || "") == arrMatches[3]
          ? string.replace(arrMatches[0], arrMatches[4])
          : string.replace(arrMatches[0], "");
      return substituteLegacy(string, file, source, context);
    }

    if (arrMatches[5]) {
      /* {{name|if|then|else}} */
      string =
        (file[arrMatches[5]] || "") == arrMatches[6]
          ? string.replace(arrMatches[0], arrMatches[7])
          : string.replace(arrMatches[0], arrMatches[8]);
      return substituteLegacy(string, file, source, context);
    }

    if (arrMatches[9]) {
      if (arrMatches[10] == "*") {
        /* {{name|*|if|then|else}} */
        string = (file[arrMatches[9]] || "").match(arrMatches[11])
          ? string.replace(arrMatches[0], arrMatches[12])
          : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, file, source, context);
      }

      if (arrMatches[10] == "^") {
        /* {{name|^|if|then|else}} */
        string = (file[arrMatches[9]] || "").match("^" + arrMatches[11])
          ? string.replace(arrMatches[0], arrMatches[12])
          : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, file, source, context);
      }

      if (arrMatches[10] == "$") {
        /* {{name|$|if|then|else}} */
        string = (file[arrMatches[9]] || "").match(arrMatches[11] + "$")
          ? string.replace(arrMatches[0], arrMatches[12])
          : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, file, source, context);
      }
    }

    if (arrMatches[9]) {
      if (arrMatches[10] == "==") {
        /* {{name|==|if|then|else}} */
        string =
          parseFloat((file[arrMatches[9]] || "").replace(",", ".")) ==
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, file, source, context);
      }

      if (arrMatches[10] == ">" || arrMatches[10] == "&gt;") {
        /* {{name|>|if|then|else}} */
        string =
          parseFloat((file[arrMatches[9]] || "").replace(",", ".")) >
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, file, source, context);
      }

      if (arrMatches[10] == ">=" || arrMatches[10] == "&gt;=") {
        /* {{name|>=|if|then|else}} */
        string =
          parseFloat((file[arrMatches[9]] || "").replace(",", ".")) >=
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, file, source, context);
      }

      if (arrMatches[10] == "<" || arrMatches[10] == "&lt;") {
        /* {{name|<|if|then|else}} */
        string =
          parseFloat((file[arrMatches[9]] || "").replace(",", ".")) <
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, file, source, context);
      }

      if (arrMatches[10] == "<=" || arrMatches[10] == "&lt;=") {
        /* {{name|<=|if|then|else}} */
        string =
          parseFloat((file[arrMatches[9]] || "").replace(",", ".")) <=
          parseFloat(arrMatches[11].replace(",", "."))
            ? string.replace(arrMatches[0], arrMatches[12])
            : string.replace(arrMatches[0], arrMatches[13]);
        return substituteLegacy(string, file, source, context);
      }
    }
  }

  string = string.replace(arrMatches[0], "");
  return substituteLegacy(string, object, source, context);
}
