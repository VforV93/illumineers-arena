import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { DamageThisPhaseWatcher } from '../../../stateWatchers/DamageThisPhaseWatcher';

// rules_text: DRAWN TO A FIGHT If an opposing character was damaged this turn, you pay 2 less to play this character. Resist +1 (Damage dealt to this character is reduced by 1.) I AIN'T GONE SOFT! Whenever you play an action that isn't a song, you may deal 1 damage to chosen character.

export default class JohnSilverVengefulPirate extends CharacterCard {
    private damageThisPhaseWatcher: DamageThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '109_ARI',
            internalName: 'john silver_vengeful pirate',
        };
    }

    protected override setupStateWatchers (registrar: StateWatcherRegistrar): void {
        this.damageThisPhaseWatcher = AbilityHelper.stateWatchers.damageThisPhase(registrar, this);
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[DRAWN TO A FIGHT] If an opposing character was damaged this turn, you pay 2 <INK_COST> less to play this character.',
            amount: (_card, player) =>
                (this.damageThisPhaseWatcher.someCharactersDamagedThisTurn(player.opponent) ? 2 : 0)
        });

        registrar.addTriggeredAbility({
            title: '[I AIN\'T GONE SOFT!] Whenever you play an action that isn\'t a song, you may deal 1 damage to chosen character.',
            optional: true,
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card.controller === context.player &&
                    event.card.isAction() &&
                    !event.card.isSong()
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 })
            }
        });
    }
}
