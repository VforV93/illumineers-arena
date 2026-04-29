import AbilityHelper from '../../../AbilityHelper';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Long Journey\ This character may enter play exerted. \Secret Path\ While this character is exerted, whenever one of your other characters quests, chosen opposing character gets -2 {S} until the start of your next turn.

export default class MickeyMouseExpeditionLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '26_WIL',
            internalName: 'mickey mouse_expedition leader',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, { ...properties, mayEnterExerted: true });
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[Long Journey]', text: 'This character may enter play exerted.' });
        registrar.addTriggeredAbility({
            title: '[Secret Path] While this character is exerted, whenever one of your other characters quests, chosen opposing character gets -2 <STRENGTH> until the start of your next turn.',
            when: {
                onQuest: (event, context) =>
                    context.source.exerted &&
                    event.card !== context.source &&
                    event.card?.controller === context.source.controller,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
