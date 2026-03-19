import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ZipperAstuteDecoy extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '141_AZS',
            internalName: 'zipper_astute decoy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[RUN INTERFERENCE] During your turn, whenever a card is put into your inkwell, another chosen character gains Resist +1 until the start of your next turn.',
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.source.owner,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
                })),
            },
        });
    }
}
