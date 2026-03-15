import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PlayType, RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I HEAR YOU Whenever one of your characters sings a song, chosen opponent reveals their hand.
// flavor_text: She heard Mariano's heart skip a beat. Was it because of the puzzle, or was he looking at her?

export default class DoloresMadrigalWithinEarshot extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '78_ARI',
            internalName: 'dolores madrigal_within earshot',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I HEAR YOU] Whenever one of your characters sings a song, chosen opponent reveals their hand.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() &&
                    event.card.controller === context.source.controller &&
                    (event.playType === PlayType.PlayFromHandSing || event.playType === PlayType.PlayFromHandSingTogether)
            },
            immediateEffect: AbilityHelper.immediateEffects.reveal((context) => ({
                target: context.player.opponent.hand,
                useDisplayPrompt: true,
                promptedPlayer: RelativePlayer.Self,
                activePromptTitle: 'Opponent\'s hand'
            }))
        });
    }
}
