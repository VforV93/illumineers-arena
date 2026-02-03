import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WebbyVanderquackJuniorProspector extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '93_WHI',
            internalName: 'webby vanderquack_junior prospector'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WORK SMARTER] Whenever this character quests, if an opponent has more cards in their inkwell than you, you may put the top card of your deck into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.inkwell.length > context.player.inkwell.length,
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Put the top card of your deck into your inkwell facedown and exerted?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.getTopCardOfDeck() }))
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
