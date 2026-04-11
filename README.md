# illumineers-arena

Implementation of the Lorcana game rules, based on the [Forceteki](https://github.com/SWU-Karabast/forceteki) architecture.

### Contributing


## Development Quickstart


#### Required Software

- Git
- Node.js v22.x

### Install Dependencies

The following demonstrates how to install dependencies and also some sample commands for interacting with the repo and running tests.

```bash
# install node dependencies
npm install
```
 
### Linting

We've configured a set of eslint rules to keep the repo looking consistent and help catch potential bugs. These rules are checked at PR time.

To facilitate using them locally, we've set up VSCode integration so the rules will be applied automatically while you work. Just install the [VSCode ESLint Extension](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint), open the repo as a folder in vscode, and everything should work automatically.

### VSCode Debugging

We have a preconfigured [launch.json](.vscode\launch.json) file with debug profiles for use in Visual Studio Code. Open the repo as a folder in vscode and the profiles should load automatically under "Run and Debug" tab (ctrl + shift + D). See https://code.visualstudio.com/docs/editor/debugging for additional details.

Once you have vscode set up, use the `Debug All Jasmine Tests` profile or open a specific test file and run `Debug Open Jasmine Test` to run tests with breakpoints, debugging, etc.

#### Debugging Tips

- You can use the `debugger;` command in node to create a breakpoint in code that will be respected by the vscode debugger
- VSCode has advanced breakpoint features such as conditional breakpoints that are extremely useful for debugging complex situations, we highly recommend reading the "Advanced breakpoint topics" section of this guide if you haven't used it before: https://code.visualstudio.com/docs/editor/debugging#_advanced-breakpoint-topics
- See our [Debugging Guide](https://github.com/SWU-Karabast/forceteki/wiki/Debugging-Guide) for detailed guides on debugging cards

## Database Setup

For information about setting up and using MongoDB for local development and production, see [MONGODB_SETUP.md](MONGODB_SETUP.md).
