import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \No Patience\ Whenever this character is challenged, chosen opponent chooses and discards a card.
// flavor_text: "It's barely a scratch! Get some rest and you'll be fine. No arguing—doctor's orders."

export default class JoshuaSweetFieldSurgeon extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '88_WIL',
            internalName: 'joshua sweet_field surgeon',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[No Patience] Whenever this character is challenged, chosen opponent chooses and discards a card.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.targets.some((t) => t === context.source),
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1,
            })),
        });
    }
}
