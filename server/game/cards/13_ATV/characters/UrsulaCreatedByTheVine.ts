import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Energy Sap\ Whenever one of your Floodborn characters quests, chosen opposing character gets -1 {S} until the start of your next turn.
// flavor_text: The vine-created copy of Vanessa was as dangerous as it was beautiful.

export default class UrsulaCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '26_ATV',
            internalName: 'ursula_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Energy Sap] Whenever one of your Floodborn characters quests, chosen opposing character gets -1 <STRENGTH> until the start of your next turn.',
            when: {
                onQuest: (event, context) => event.card?.isCharacter() && event.card.hasSomeSubtype(Subtype.Floodborn) && event.card.controller === context.source.controller,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
