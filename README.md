# SaveKart

SaveKart is a bilingual English/Telugu shopping list app. Add individual items, paste a list or scan a receipt into a template draft. Name it and choose **Save Template**. In **Templates**, **Use template** creates an independent shopping list. In **My List**, select a list and choose **+ Add Item** to extend it, or choose **New list** to start from scratch.

Tap an item to edit its price or quantity. **Purchased** and **Restore** change its purchase status. Only purchased items count toward spending and budget alerts.

## Deploy on the existing Netlify site

Connect the existing SaveKart site to this GitHub repository in its continuous deployment settings. Select the main branch, use the project root as the base directory, run `npm run build`, and publish `dist`. Deploy the project with its Netlify Function. A static-only upload of the dist folder supports device storage alone.

The function uses the site’s Netlify Blobs key-value database. Netlify supplies the function’s database credentials. Keep deploying to the same site to retain access to the same database.

## Saving and recovery

SaveKart saves edits in this browser immediately and syncs them to the cloud when available. In Settings, check the cloud status and save your private recovery key somewhere safe. Anyone with the key can open and edit that workspace. Use **Restore from cloud** with the key to open the same data on another device. If devices edit independently, SaveKart detects a conflicting cloud revision. Keep a separate copy to preserve local changes or explicitly restore the cloud version.

The previous version kept data only in page memory. Lists lost before the upgrade cannot be recovered. Before refreshing an open old-version tab, copy any lists you want to keep.

## Local development

Use Node 24. Run `npm ci`, then `npm run dev` for the front end. Run `npm run lint` and `npm run build` for checks. Use Netlify Dev to exercise the function with a local Blobs store.
