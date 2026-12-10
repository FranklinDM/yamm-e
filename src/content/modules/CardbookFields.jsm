"use strict";

var EXPORTED_SYMBOLS = ["splitCardbookField"];

function splitCardbookField(card, string) {
  string = string.split("#");
  string[0] = string[0] || "";
  string[1] = string[1] || "";
  string[2] = string[2] || 0;

  switch (string[0]) {
    case "adr":
    case "email":
    case "impp":
    case "tel":
    case "url":
      var object = card[string[0]] || "";
      object = object.filter(function (element) {
        return string[1]
          ? element[1].some(function (element) {
              return (
                element.replace(/TYPE=/i, "").toUpperCase() ==
                string[1].replace(/TYPE=/i, "").toUpperCase()
              );
            })
          : true;
      });
      return object[string[2]] ? object[string[2]][0] : "";

    case "adrpostoffice":
      var object = card["adr"] || "";
      object = object.filter(function (element) {
        return string[1]
          ? element[1].some(function (element) {
              return (
                element.replace(/TYPE=/i, "").toUpperCase() ==
                string[1].replace(/TYPE=/i, "").toUpperCase()
              );
            })
          : true;
      });
      return object[string[2]] ? object[string[2]][0][0] : "";

    case "adrextended":
      var object = card["adr"] || "";
      object = object.filter(function (element) {
        return string[1]
          ? element[1].some(function (element) {
              return (
                element.replace(/TYPE=/i, "").toUpperCase() ==
                string[1].replace(/TYPE=/i, "").toUpperCase()
              );
            })
          : true;
      });
      return object[string[2]] ? object[string[2]][0][1] : "";

    case "adrstreet":
      var object = card["adr"] || "";
      object = object.filter(function (element) {
        return string[1]
          ? element[1].some(function (element) {
              return (
                element.replace(/TYPE=/i, "").toUpperCase() ==
                string[1].replace(/TYPE=/i, "").toUpperCase()
              );
            })
          : true;
      });
      return object[string[2]] ? object[string[2]][0][2] : "";

    case "adrlocality":
      var object = card["adr"] || "";
      object = object.filter(function (element) {
        return string[1]
          ? element[1].some(function (element) {
              return (
                element.replace(/TYPE=/i, "").toUpperCase() ==
                string[1].replace(/TYPE=/i, "").toUpperCase()
              );
            })
          : true;
      });
      return object[string[2]] ? object[string[2]][0][3] : "";

    case "adrregion":
      var object = card["adr"] || "";
      object = object.filter(function (element) {
        return string[1]
          ? element[1].some(function (element) {
              return (
                element.replace(/TYPE=/i, "").toUpperCase() ==
                string[1].replace(/TYPE=/i, "").toUpperCase()
              );
            })
          : true;
      });
      return object[string[2]] ? object[string[2]][0][4] : "";

    case "adrpostalcode":
      var object = card["adr"] || "";
      object = object.filter(function (element) {
        return string[1]
          ? element[1].some(function (element) {
              return (
                element.replace(/TYPE=/i, "").toUpperCase() ==
                string[1].replace(/TYPE=/i, "").toUpperCase()
              );
            })
          : true;
      });
      return object[string[2]] ? object[string[2]][0][5] : "";

    case "adrcountry":
      var object = card["adr"] || "";
      object = object.filter(function (element) {
        return string[1]
          ? element[1].some(function (element) {
              return (
                element.replace(/TYPE=/i, "").toUpperCase() ==
                string[1].replace(/TYPE=/i, "").toUpperCase()
              );
            })
          : true;
      });
      return object[string[2]] ? object[string[2]][0][6] : "";

    case "others":
      var object = card[string[0]] || "";
      object = object.filter(function (element) {
        return string[1]
          ? element.split(":")[0].toUpperCase() == string[1].toUpperCase()
          : true;
      });
      return object[string[2]] ? object[string[2]].split(":")[1] : "";

    case "photo":
    case "logo":
    case "sound":
      var object = card[string[0]] || "";
      return card[string[0]].localURI || "";

    default:
      return card[string[0]] || "";
  }
}
