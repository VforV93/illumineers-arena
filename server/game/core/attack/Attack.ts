import type Game from '../Game';
import type { Card } from '../card/Card';
import * as Contract from '../utils/Contract';
import { EffectName } from '../Constants';
import type { IAttackableCard } from '../card/CardInterfaces';
import type { Player } from '../Player';
import type { AbilityContext } from '../ability/AbilityContext';
import type { ICharacterCard } from '../card/propertyMixins/CharacterProperties';

export class Attack {
    private readonly game: Game;
    public readonly attacker: ICharacterCard;
    public readonly attackingPlayer: Player;
    public readonly attackerInPlayId: number;
    public readonly isRush: boolean;
    public readonly challengedDamagedCharacter: boolean;
    public readonly targetInPlayMap = new Map<IAttackableCard, number>();

    private readonly attackerCombatDamageOverride?: (attack: Attack, context: AbilityContext) => number;
    private unitControllersChanged = new Set<IAttackableCard>();
    private targets: IAttackableCard[];
    private defendingPlayer: Player;

    public previousAttack: Attack;

    public constructor(
        game: Game,
        attacker: ICharacterCard,
        targets: IAttackableCard[],
        isRush: boolean = false,
        attackerCombatDamageOverride?: (attack: Attack, context: AbilityContext) => number
    ) {
        this.game = game;
        this.attacker = attacker;
        this.attackingPlayer = attacker.controller;
        this.targets = targets;
        this.defendingPlayer = targets[0].controller;
        this.targetInPlayMap = new Map(targets.filter((target) => target.isCharacter()).map((target) => [target, target.inPlayId]));
        this.attackerCombatDamageOverride = attackerCombatDamageOverride;

        // we grab the in-play IDs of the attacker and defender cards in case other abilities need to refer back to them later.
        // e.g., to check if the defender was defeated
        this.attackerInPlayId = attacker.inPlayId;

        this.isRush = isRush;
        this.challengedDamagedCharacter = targets.some((t) => t.isCharacter() && (t.damage ?? 0) > 0);
    }

    public getAttackerCombatDamage(context: AbilityContext): number | null {
        const attackDamage = this.attackerCombatDamageOverride
            ? this.attackerCombatDamageOverride(this, context)
            : this.getChallengeDamageForCharacter(this.attacker);

        Contract.assertNonNegative(attackDamage, `Attacker combat damage cannot be negative: ${attackDamage}`);

        return attackDamage;
    }

    public unitChangedController(unit: IAttackableCard): void {
        Contract.assertTrue(
            unit === this.attacker || this.targets.includes(unit),
            `Attempting to register attack controller change for unit ${unit.internalName} that is not part of the attack`
        );
        this.unitControllersChanged.add(unit);
    }

    public getDefendingPlayer(): Player {
        return this.defendingPlayer;
    }

    public getSingleTarget(): IAttackableCard {
        Contract.assertTrue(this.targets.length === 1, `Expected one target but there are multiple (${this.targets.length})`);
        return this.targets[0];
    }

    public getAllTargets(): IAttackableCard[] {
        return this.targets;
    }

    public targetIsCharacter(condition: (card: ICharacterCard) => boolean = () => true, allowMultipleMatches: boolean = false): boolean {
        const matchingUnits = [];

        for (const target of this.targets) {
            if (!target.isCharacter()) {
                continue;
            }
            if (!target.isInPlay()) {
                continue;
            }
            if (condition(target)) {
                matchingUnits.push(target);
            }
        }

        if (!allowMultipleMatches) {
            Contract.assertFalse(this.targets.length > 1, 'Expected at most one target');
        }
        return matchingUnits.length > 0;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    public getTargetCombatDamage(_context: AbilityContext): number | null {
        // If we ever need to override the combat damage for the defender, we can follow the same pattern as attackerCombatDamageOverride
        return this.targets.reduce(
            (total, target) => total + (target.isCharacter() ? this.getChallengeDamageForCharacter(target) : 0), 0
        );
    }

    // public hasOverwhelm(): boolean {
    //     return this.attacker.hasSomeKeyword(KeywordName.Overwhelm);
    // }

    public attackerDealsDamageBeforeDefender(): boolean {
        return this.attacker.hasOngoingEffect(EffectName.DealsDamageBeforeDefender);
    }

    public getLegalTargets(): IAttackableCard[] {
        if (!this.isAttackerLegal()) {
            return [];
        }

        // filter out any defenders that have changed controllers
        return this.targets.filter((target) => !this.unitControllersChanged.has(target));
    }

    public isAttackerLegal(): boolean {
        return this.attacker.isInPlay() && !this.unitControllersChanged.has(this.attacker);
    }

    public isInvolved(card: Card): boolean {
        return (
            ([this.attacker as Card, this.targets as Card[]].includes(card))
        );
    }

    private getChallengeDamageForCharacter(involvedCharacter: ICharacterCard): number {
        Contract.assertTrue(
            involvedCharacter.isInPlay(),
            `Character ${involvedCharacter.title} zone is ${involvedCharacter.zoneName}, cannot participate in combat`
        );
        if (involvedCharacter.hasOngoingEffect(EffectName.UseWillpowerForChallengeDamage)) {
            return involvedCharacter.getWillpower();
        }
        return involvedCharacter.getStrength();
    }
}
