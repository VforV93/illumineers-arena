import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LennyToyBinoculars extends CharacterCard {
    protected override getImplementationId () {
        return { id: '79_WIL', internalName: 'lenny_toy binoculars' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Take a Good Look] When you play this character, chosen opponent reveals their hand and discards an action card of your choice.',
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                target: context.player.opponent.hand,
                canChooseFewer: false,
                cardCondition: (card) => card.isAction(),
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
            })),
        });
        registrar.addTriggeredAbility({
            title: '[Comin\' Up Fast] Once during your turn, whenever you play an action, you may ready this character.',
            optional: true, limit: this.game.abilityLimit.perRound(1),
            when: { onCardPlayed: (event, context) => event.card.isAction() && event.player === context.source.owner && context.source.owner === context.game.actionPhaseActivePlayer },
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
        });
    }
}
