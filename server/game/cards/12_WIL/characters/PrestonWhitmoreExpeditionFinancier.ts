import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Price of Progress\ When you play this character, you may put the top 2 cards of your deck into your discard.
// flavor_text: "I promised all of you I'd keep your secrets. And Preston Whitmore <always> keeps a promise."

export default class PrestonWhitmoreExpeditionFinancier extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '110_WIL',
            internalName: 'preston whitmore_expedition financier',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Price of Progress] When you play this character, you may put the top 2 cards of your deck into your discard.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.discardFromDeck((context) => ({
                target: context.player,
                amount: 2,
            })),
        });
    }
}
