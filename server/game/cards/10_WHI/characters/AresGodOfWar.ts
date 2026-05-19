import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class AresGodOfWar extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '104_WHI',
            internalName: 'ares_god of war',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[CALL TO BATTLE] Once during your turn, whenever you put a card under one of your characters or locations, you may ready chosen character. If you do, that character can\'t quest for the rest of this turn.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onPutCardUnder: (event, context) =>
                    event.card.controller === context.source.owner &&
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    (event.card.isCharacter() || event.card.isLocation())
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                canChooseNoCards: true,
                immediateEffect: AbilityHelper.immediateEffects.ready()
            },
            ifYouDo: {
                title: 'If you do, that character can\'t quest for the rest of this turn.',
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest })
                })
            }
        });
    }
}
