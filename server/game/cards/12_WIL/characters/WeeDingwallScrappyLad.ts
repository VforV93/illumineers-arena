import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Challenger> +2 (While challenging, this character gets +2 {S}.)
// flavor_text: "No big flower's gonnae block our way, Da. I'll tear it apart with me own hands."

export default class WeeDingwallScrappyLad extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '176_WIL',
            internalName: 'wee dingwall_scrappy lad',
        };
    }
}
