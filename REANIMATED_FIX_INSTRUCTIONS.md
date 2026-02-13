# Reanimated Fix Instructions

The "Worklets" version mismatch (0.7.3 vs 0.5.1) occurs because `react-native-reanimated` 4.x depends on `react-native-worklets` (formerly worklets-core) matching the native runtime version bundled in Expo Go.

## Fix Applied
We have explicitly installed `react-native-worklets@0.5.1` to match the native runtime version (0.5.1).

## Next Steps
Please restart your development server with cache clearing:

```bash
npx expo start -c
```

This should resolve the runtime error.
