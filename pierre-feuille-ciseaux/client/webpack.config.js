const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
  entry: {
    bundle: './src/js/index.js',
    bundleAi: './src/js/indexAi.js',
  },
  output: {
    path: path.resolve(__dirname, '../server/public'),
    filename: '[name].js',
    clean: true,
  },
  mode: "production",
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, 'css-loader'],
      },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: 'style.css',
    }),
    new HtmlWebpackPlugin({
      template: './src/html/index.html',
      filename: 'index.html',
      chunks: [],
    }),
    new HtmlWebpackPlugin({
      template: './src/html/about.html',
      filename: 'about.html',
      chunks: [],
    }),
    new HtmlWebpackPlugin({
      template: './src/html/pfc.html',
      filename: 'pfc.html',
      chunks: ['bundle'],
    }),
    new HtmlWebpackPlugin({
      template: './src/html/pfcia.html',
      filename: 'pfcia.html',
      chunks: ['bundleAi'],
    }),
    new CopyWebpackPlugin({
      patterns: [
        { from: './src/images', to: 'images' },
      ],
    }),
  ],
  resolve: {
    extensions: ['.js'],
  },
};
