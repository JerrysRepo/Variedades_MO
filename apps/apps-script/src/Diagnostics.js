function probarConexionMomo() {
  var config = getConfig();
  var products = readPublicProducts(config);
  var site = readSiteContent();
  var categories = readPublicCategories();
  var benefits = readPublicBenefits();
  var sheet = SpreadsheetApp.openById(config.spreadsheetId).getSheetByName(PRODUCTS_SHEET);
  if (!sheet) throw new Error('Missing sheet: Mis productos');
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0].map(normalizeClientLabel);
  var visible = rows.slice(1).filter(function (row) {
    return normalizeBoolean(row[headers.indexOf('mostrar')]);
  }).length;
  if (visible !== products.length)
    throw new Error(
      'Hay ' +
        visible +
        ' filas marcadas para mostrar, pero solo ' +
        products.length +
        ' productos válidos dentro del límite. Revisa los avisos por fila en el registro.',
    );
  var result = {
    productos: products.length,
    categorias: categories.length,
    beneficios: benefits.length,
  };
  Logger.log('Conexión correcta con ' + site.brand.name + ': ' + JSON.stringify(result));
  return result;
}
