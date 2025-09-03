const path = require('path');

module.exports = {
  mode: 'production',
  target: 'node',
  externals: ['aws-sdk'],
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    extensions: ['.ts', '.js'],
    alias: {
      '@domain': path.resolve(__dirname, 'src/domain'),
      '@application': path.resolve(__dirname, 'src/application'),
      '@infrastructure': path.resolve(__dirname, 'src/infrastructure'),
      '@handlers': path.resolve(__dirname, 'src/handlers'),
    },
  },
  output: {
    libraryTarget: 'commonjs2',
    filename: '[name].js',
  },
};