import { nodeResolve } from '@rollup/plugin-node-resolve';
import babel from '@rollup/plugin-babel';
import terser from '@rollup/plugin-terser';

const config = [
  // UMD build for browsers (development)
  {
    input: 'src/index.js',
    output: {
      file: 'dist/cartz.js',
      format: 'umd',
      name: 'Cartz',
      sourcemap: true
    },
    plugins: [
      nodeResolve(),
      babel({
        babelHelpers: 'bundled',
        presets: [
          ['@babel/preset-env', {
            targets: {
              browsers: ['> 1%', 'last 2 versions', 'not dead']
            }
          }]
        ]
      })
    ]
  },

  // UMD build for browsers (production - minified)
  {
    input: 'src/index.js',
    output: {
      file: 'dist/cartz.min.js',
      format: 'umd',
      name: 'Cartz',
      sourcemap: true
    },
    plugins: [
      nodeResolve(),
      babel({
        babelHelpers: 'bundled',
        presets: [
          ['@babel/preset-env', {
            targets: {
              browsers: ['> 1%', 'last 2 versions', 'not dead']
            }
          }]
        ]
      }),
      terser({
        compress: {
          drop_console: false,
          pure_funcs: ['console.log']
        }
      })
    ]
  },

  // ES Module build
  {
    input: 'src/index.js',
    output: {
      file: 'dist/cartz.esm.js',
      format: 'es',
      sourcemap: true
    },
    plugins: [
      nodeResolve(),
      babel({
        babelHelpers: 'bundled',
        presets: [
          ['@babel/preset-env', {
            targets: {
              esmodules: true
            }
          }]
        ]
      })
    ]
  }
];

export default config;
