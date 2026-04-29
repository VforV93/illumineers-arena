import { LocationCard } from '../../../core/card/LocationCard';


// flavor_text: The mermaids told Peter they'd seen some items floating by several days earlier, but they were more concerned that one of their sisters had gone missing.

export default class NeverLandMermaidLagoon extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '32_INK',
            internalName: 'never land_mermaid lagoon',
        };
    }
}
