import JsonResponseBuilder from './JsonResponseBuilder.js';

export default class RandomJsonResponseBuilder extends JsonResponseBuilder {
  buildBody() {
    const randomValue = Math.floor(Math.random() * 101);
    this.res.write(JSON.stringify({ randomValue }));
  }
}
