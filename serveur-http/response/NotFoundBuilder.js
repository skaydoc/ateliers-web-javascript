import HtmlResponseBuilder from './HtmlResponseBuilder.js';

export default class NotFoundBuilder extends HtmlResponseBuilder {
  buildHeader() {
    this.res.statusCode = 404;
    this.res.setHeader('Content-Type', 'text/html; charset=utf-8');
    this.res.write('<html><body>');
  }

  buildBody() {
    this.res.write(`<h1>404</h1><p>Page non trouvée</p>`);
  }
}
