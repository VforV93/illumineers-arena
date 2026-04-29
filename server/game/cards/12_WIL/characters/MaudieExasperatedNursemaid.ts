import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Resist> +1 (Damage dealt to this character is reduced by 1.)
// flavor_text: "I'm here to look after three <bairns>, not three <bears>!"

export default class MaudieExasperatedNursemaid extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '188_WIL',
            internalName: 'maudie_exasperated nursemaid',
        };
    }
}
