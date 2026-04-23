import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Evasive> (Only characters with Evasive can challenge this character.)
// flavor_text: “Go on. You can say it. That was cool, right?”

export default class FrozoneSuperSlick extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '46_WIL',
            internalName: 'frozone_super slick',
        };
    }
}
