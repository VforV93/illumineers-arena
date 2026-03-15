import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Heihei.) Resist +1 (Damage dealt to this character is reduced by 1.) CLEAR YOUR MIND When you play this character, put all cards from your hand into your inkwell facedown and exerted.

export default class HeiheiExpandedConsciousness extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '163_ARI',
            internalName: 'heihei_expanded consciousness',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CLEAR YOUR MIND] When you play this character, put all cards from your hand into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const handCards = context.player.hand;
                return handCards.map((card) =>
                    AbilityHelper.immediateEffects.inkCard(() => ({ target: card }))
                );
            })
        });
    }
}
