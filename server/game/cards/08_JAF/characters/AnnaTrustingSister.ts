import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WE CAN DO THIS TOGETHER When you play this character, if you have a character named Elsa in play, you may put the top card of your deck into your inkwell facedown and exerted.
export default class AnnaTrustingSister extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '157_JAF',
            internalName: 'anna_trusting sister',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WE CAN DO THIS TOGETHER] When you play this character, if you have a character named Elsa in play, you may put the top card of your deck into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasCardInPlayWithTitle('Elsa', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Put the top card of your deck into your inkwell facedown and exerted?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.getTopCardOfDeck() })),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
