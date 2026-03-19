import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KakamoraPiratePitcher extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '105_AZS',
            internalName: 'kakamora_pirate pitcher',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DIZZYING SPEED] When you play this character, chosen Pirate character gains Evasive until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Pirate),
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.source.owner,
                    effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
                })),
            },
        });
    }
}
