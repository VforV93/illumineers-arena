import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Scientific Scrutiny\ When you play this character, look at the top card of your deck. Put it on either the top or the bottom of your deck.
// flavor_text: "Fascinating. What unusual markings! I can't wait to bring my findings back to S.H.U.S.H."

export default class DrSaraBellumHeadOfResearch extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '152_WIL',
            internalName: 'dr. sara bellum_head of research',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Scientific Scrutiny] When you play this character, look at the top card of your deck. Put it on either the top or the bottom of your deck.',
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                const topCard = context.player.getTopCardOfDeck();
                return {
                    target: topCard,
                    perCardButtons: [
                        {
                            text: 'Put on top',
                            arg: 'top',
                            immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                        },
                        {
                            text: 'Put on bottom',
                            arg: 'bottom',
                            immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                        },
                    ],
                };
            }),
        });
    }
}
