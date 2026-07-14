import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Shift> 6 {I} (You may pay 6 {I} to play this on top of one of your characters named Omnidroid.) <Resist> +2 (Damage dealt to this character is reduced by 2.) \Return on Investment\ When you shift this character, you may return all cards under it to your hand.

export default class OmnidroidUltimateIteration extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '196_ATV',
            internalName: 'omnidroid_ultimate iteration',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Return on Investment] When you shift this character, you may return all cards under it to your hand.',
            optional: true,
            when: {
                onShiftDeclared: (event, context) => event.shiftingCharacter === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand((context) => ({ target: context.source.getCardsUnder() })),
        });
    }
}
