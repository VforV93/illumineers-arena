import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: COME ALONG, CHILDREN When you play this character and whenever she quests, you may play a character with cost 2 or less from your discard for free.
// flavor_text: Her pups will follow her anywhere.

export default class PerditaDevotedMother extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '15_INK',
            internalName: 'perdita_devoted mother',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[COME ALONG, CHILDREN]',
            text: 'When you play this character and whenever she quests, you may play a character with cost 2 or less from your discard for free.'
        });

        const playFromDiscardEffect = AbilityHelper.immediateEffects.optional((context) => ({
            playerChoosingOptional: RelativePlayer.Self,
            title: 'Play a character with cost 2 or less from your discard for free?',
            innerSystem: AbilityHelper.immediateEffects.selectCard({
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                }),
            }),
        }));

        registrar.addWhenPlayedAbility({
            title: '[COME ALONG, CHILDREN] When you play this character, you may play a character with cost 2 or less from your discard for free.',
            hideFromPanel: true,
            immediateEffect: playFromDiscardEffect as any,
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[COME ALONG, CHILDREN] Whenever she quests, you may play a character with cost 2 or less from your discard for free.',
            hideFromPanel: true,
            immediateEffect: playFromDiscardEffect as any,
        });
    }
}
