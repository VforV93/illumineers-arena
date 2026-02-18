import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOK ME IN THE EYE Whenever this character quests, chosen opposing character gets -2 and gains Reckless until the start of your next turn.
export default class KaaHypnotizingPython extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '21_JAF',
            internalName: 'kaa_hypnotizing python',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[LOOK ME IN THE EYE] Whenever this character quests, chosen opposing character gets -2 <STRENGTH> and gains Reckless until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                        target: context.target,
                        targetPlayer: ctx.source.owner,
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: -2,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0,
                        }),
                    })),
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                        target: context.target,
                        targetPlayer: ctx.source.owner,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless }),
                    })),
                ]),
            },
        });
    }
}

