import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'M GOING HOME! During your turn, this character gains Evasive. (They can challenge characters with Evasive.) I DIDN'T GET RICH BY BEING STUPID During your turn, whenever this character banishes another character in a challenge, you may play an item for free.
// flavor_text: He can make money anywhere.

export default class ScroogeMcduckRichestDuckInTheWorld extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '154_INK',
            internalName: 'scrooge mcduck_richest duck in the world',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I\'M GOING HOME!] During your turn, this character gains Evasive.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.game.actionPhaseActivePlayer === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
        });

        registrar.addTriggeredAbility({
            title: '[I DIDN\'T GET RICH BY BEING STUPID] During your turn, whenever this character banishes another character in a challenge, you may play an item for free.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.controller === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Item,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                }),
            },
        });
    }
}
