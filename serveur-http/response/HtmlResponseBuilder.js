import ResponseBuilder from './ResponseBuilder.js';

export default class HtmlResponseBuilder extends ResponseBuilder {

  buildHeader() {
    this.res.statusCode = 200;
    this.res.setHeader('Content-Type', 'text/html; charset=utf-8');

    this.res.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Trivial Server</title>
          <link href="./public/style/style.css" rel="stylesheet" type="text/css">
        </head>
        <body>
    `);
  }

  buildFooter() {
    this.res.write(`
        <footer>${new Date().toISOString()}</footer>
        </body>
      </html>
    `);
  }
}
