// Public configuration only. Never put account credentials or consent strings here.
// Registration, site verification and permission to serve ads are separate steps.
export const inventory = {
  publisher: 'ca-pub-7156113960853894',
  display: {provider:'off', slots:{games:'', series:''}, sponsor:null},
  video: {provider:'off', shows:[], tag:'', sponsor:null},
  games: {provider:'off', titles:[], intervalSeconds:180},
  // Replace with a reviewed consent / age decision before switching on a network.
  // A stored preference can veto a request, never grant consent on its own.
  allowed: async ({format, provider, id}) => false
}
