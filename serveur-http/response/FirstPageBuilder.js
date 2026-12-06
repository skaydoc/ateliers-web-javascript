import HtmlResponseBuilder from './HtmlResponseBuilder.js';

export default class FirstPageBuilder extends HtmlResponseBuilder {
  buildBody() {
    this.res.write('<h1>First</h1><p>Page /first</p>');
  }
}
