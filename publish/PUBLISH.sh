#!/bin/sh
cd "$(dirname "$0")"
exec node publish.js "$@"
