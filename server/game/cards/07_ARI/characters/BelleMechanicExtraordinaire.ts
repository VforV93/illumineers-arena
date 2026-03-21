import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, PlayType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 7 SALVAGE For each item card in your discard, you pay 1 less to play this character using her Shift ability. REPURPOSE Whenever this character quests, you may put up to 3 item cards from your discard on the bottom of your deck to gain 1 lore for each item card moved this way.
export default class BelleMechanicExtraordinaire extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '126_ARI',
            internalName: 'belle_mechanic extraordinaire',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[SALVAGE] For each item card in your discard, you pay 1 less to play this character using her Shift ability.',
            amount: (_card, player) => player.getDiscardCards({ condition: (c) => c.isItem() }).length,
            attachTargetCondition: (_attachTarget, _adjusterSource, context) => context.playType === PlayType.PlayFromHandShift,
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[REPURPOSE] Whenever this character quests, you may put up to 3 item cards from your discard on the bottom of your deck to gain 1 lore for each item card moved this way.',
            optional: true,
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.UpTo,
                numCards: 3,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Gain 1 lore for each item card moved this way.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({
                    loreAmount: Array.isArray(ifYouDoContext.target) ? ifYouDoContext.target.length : 1,
                    type: GainLoreType.Other,
                }),
            }),
        });
    }
}
