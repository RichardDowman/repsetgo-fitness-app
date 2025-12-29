#!/bin/bash
yarn build
cd dist && ln -sf src/main.js main.js

