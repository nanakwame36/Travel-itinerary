# CURSOR SAFE MODE

## 🛡️ Protection Rules

### 1. NEVER apply changes immediately

- Always review diffs before accepting
- Use "Generate diff only" when possible
- Test changes in isolation

### 2. ALWAYS request "Generate diff only"

- Review all changed files
- Check for unintended modifications
- Verify no breaking changes

### 3. Review changed files one by one

- Don't accept bulk changes blindly
- Check each file's diff carefully
- Look for:
  - Removed imports
  - Changed function signatures
  - Modified configurations
  - Altered dependencies

### 4. After every Cursor modification:

#### Frontend:

```bash
npm run lint          # Check for errors
npm run format:check  # Verify formatting
npm test              # Run tests
npm run start:web     # Test in browser
```

#### Backend:

```bash
cd backend
npm run lint          # Check for errors
npm run format:check  # Verify formatting
npm test              # Run tests
npm start             # Test server starts
```

### 5. Never let Cursor replace these files without review:

#### Critical Configuration Files:

- `App.js` - Main app entry point
- `babel.config.js` - Babel configuration
- `package.json` - Dependencies
- `metro.config.js` - Metro bundler config
- `app.json` - Expo configuration

#### Critical Directories:

- `src/navigation/` - Navigation setup
- `src/components/SafeText.js` - Text sanitization
- `src/components/SafeEmoji.js` - Emoji fallback
- `backend/server.js` - Server entry point
- `backend/routes/` - API routes

#### Database Files:

- `supabase/migrations/*.sql` - Database schema
- Any SQL files in `backend/db/`

### 6. SafeText & SafeEmoji Protection

**NEVER** let Cursor:

- Remove `SafeText` imports
- Replace `SafeText` with regular `Text`
- Modify `SafeText.js` logic without review
- Remove `SafeEmoji` usage

**ALWAYS**:

- Use `SafeText` for all text rendering
- Use `SafeEmoji` for emojis on web
- Check that new components use `SafeText`

### 7. React Native Web Protection

**Watch for**:

- Direct `<Text>` usage (should be `<SafeText>`)
- `gap` property in StyleSheet (not supported)
- Inline styles with periods or commas
- Template strings with periods in JSX

**Required**:

- All text must use `SafeText`
- Use margins instead of `gap`
- Sanitize all dynamic strings

### 8. Pre-commit Checklist

Before committing any Cursor-generated changes:

- [ ] Run `npm run lint` (frontend)
- [ ] Run `cd backend && npm run lint` (backend)
- [ ] Run `npm test` (frontend)
- [ ] Run `cd backend && npm test` (backend)
- [ ] Test app in browser (`npm run web`)
- [ ] Test app on mobile (if possible)
- [ ] Check console for errors
- [ ] Verify no "Unexpected text node" errors
- [ ] Verify no "Failed to construct 'Text'" errors

### 9. Emergency Rollback

If Cursor breaks something:

```bash
# Frontend
git checkout HEAD -- src/
git checkout HEAD -- package.json
npm install

# Backend
git checkout HEAD -- backend/
cd backend && npm install

# Restart
npm run start:all
```

### 10. Safe Editing Workflow

1. **Create a branch** before major changes
2. **Commit current state** before Cursor edits
3. **Review diff** after Cursor changes
4. **Test thoroughly** before committing
5. **Keep backups** of critical files

### 11. Protected Patterns

These patterns should **NEVER** be changed without review:

```javascript
// SafeText usage
import SafeText from '../components/SafeText'
;<SafeText>...</SafeText>

// Date formatting (no periods)
const month = date.toLocaleDateString('en-US', { month: 'short' }).replace(/\./g, '')

// StyleSheet (no gap property)
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    // gap: 8,  // ❌ NOT ALLOWED
    // Use marginLeft/marginRight instead
  },
})
```

### 12. Testing After Changes

**Always test**:

- ✅ All input fields (CreateTripScreen)
- ✅ Destination search (suggestions appear)
- ✅ Calendar date selection
- ✅ Navigation between screens
- ✅ Hamburger menu (web)
- ✅ Form submissions
- ✅ API calls

### 13. Error Monitoring

Watch for these errors in console:

- `Unexpected text node: .`
- `Failed to construct 'Text'`
- `Image: style.resizeMode is deprecated`
- `Image: style.tintColor is deprecated` (from React Navigation - can ignore)

### 14. File Backup Strategy

Before major Cursor sessions:

```bash
# Create backup of critical files
cp App.js App.js.backup
cp package.json package.json.backup
cp babel.config.js babel.config.js.backup
cp metro.config.js metro.config.js.backup
```

---

## 🚨 Red Flags

**STOP and review if Cursor tries to**:

- Remove `SafeText` or `SafeEmoji`
- Change `package.json` dependencies drastically
- Modify `babel.config.js` or `metro.config.js`
- Delete migration files
- Change navigation structure
- Remove error handling
- Simplify complex logic without explanation

---

## ✅ Safe Mode Checklist

Before accepting any Cursor changes:

- [ ] Diff reviewed line by line
- [ ] No critical files modified
- [ ] SafeText still used everywhere
- [ ] No gap properties added
- [ ] Tests still pass
- [ ] App still runs
- [ ] No new console errors

---

**Remember**: It's better to be slow and safe than fast and broken! 🛡️
